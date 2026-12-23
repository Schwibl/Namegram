use http_body_util::BodyExt;
use serde_json::{Value, json};
use vercel_runtime::{Error, Request, Response, ResponseBody};

pub async fn read_body(req: Request) -> Result<Vec<u8>, Error> {
    let bytes = req.into_body().collect().await?.to_bytes();
    Ok(bytes.to_vec())
}

pub fn json_response(status: u16, payload: Value) -> Result<Response<ResponseBody>, Error> {
    Ok(Response::builder()
        .status(status)
        .header("content-type", "application/json; charset=utf-8")
        .header("cache-control", "no-store")
        .body(payload.to_string().into())?)
}

pub fn method_not_allowed(allow: &str) -> Result<Response<ResponseBody>, Error> {
    Ok(Response::builder()
        .status(405)
        .header("allow", allow)
        .header("content-type", "application/json; charset=utf-8")
        .body(json!({ "error": "Method not allowed" }).to_string().into())?)
}

pub fn bad_request(message: &str) -> Result<Response<ResponseBody>, Error> {
    json_response(400, json!({ "error": message }))
}
