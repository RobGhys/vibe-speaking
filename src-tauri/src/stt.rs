use reqwest::multipart;

pub async fn transcribe_audio(api_key: &str, audio_bytes: Vec<u8>) -> Result<String, String> {
    let file_part = multipart::Part::bytes(audio_bytes)
        .file_name("recording.webm")
        .mime_str("audio/webm")
        .map_err(|e| e.to_string())?;

    let form = multipart::Form::new()
        .text("model", "voxtral-mini-latest")
        .part("file", file_part);

    let client = reqwest::Client::new();
    let response = client
        .post("https://api.mistral.ai/v1/audio/transcriptions")
        .header("x-api-key", api_key)
        .multipart(form)
        .send()
        .await
        .map_err(|e| format!("Request failed: {e}"))?;

    if !response.status().is_success() {
        let status = response.status();
        let body = response.text().await.unwrap_or_default();
        return Err(format!("API error {status}: {body}"));
    }

    let json = response
        .json::<serde_json::Value>()
        .await
        .map_err(|e| format!("Failed to parse response: {e}"))?;

    json["text"]
        .as_str()
        .map(String::from)
        .ok_or_else(|| "No 'text' field in response".to_string())
}
