use serde::Serialize;
use std::fmt::Display;

/// Serializable error that carries a dictionary code instead of user-facing text.
/// The frontend translates `code` with the active locale and appends `detail`,
/// which is the original OS/library message and is intentionally untranslated.
#[derive(Serialize, Clone, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct AppError {
    pub code: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub detail: Option<String>,
}

impl AppError {
    pub fn new(code: &str) -> Self {
        Self {
            code: code.to_string(),
            detail: None,
        }
    }

    pub fn with_detail(code: &str, detail: impl Display) -> Self {
        Self {
            code: code.to_string(),
            detail: Some(detail.to_string()),
        }
    }
}

pub type AppResult<T> = Result<T, AppError>;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn serializes_code_and_optional_detail() {
        let plain = serde_json::to_value(AppError::new("errors.saveFailed")).unwrap();
        assert_eq!(plain["code"], "errors.saveFailed");
        assert!(plain.get("detail").is_none());

        let detailed =
            serde_json::to_value(AppError::with_detail("errors.saveFailed", "disk full")).unwrap();
        assert_eq!(detailed["code"], "errors.saveFailed");
        assert_eq!(detailed["detail"], "disk full");
    }
}
