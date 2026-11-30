use anyhow::Result;
use log::info;
use serde::Deserialize;
use serde::Serialize;
use std::fs::File;
use std::io::BufReader;
use std::net::SocketAddr;

const CONFIG_FILE_PATH: &str = "src/config/config.json";

#[derive(Serialize, Deserialize, Debug)]
pub struct WavesServerConfig {
    pub address: SocketAddr,
    pub auth: WavesServerConfigAuth,
    pub db: WavesServerConfigDB,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct WavesServerConfigAuth {
    pub google: WavesServerConfigAuthGoogle,
    /// Email/password sign in through a Cognito user pool. Optional
    pub cognito: Option<WavesServerConfigAuthCognito>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct WavesServerConfigAuthGoogle {
    pub client_ids: Vec<String>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct WavesServerConfigAuthCognito {
    /// AWS region of the user pool, e.g. `us-west-2`
    pub region: String,
    /// e.g. `us-west-2_AbCdEfGhI`
    pub user_pool_id: String,
    /// App client ids allowed as the token audience
    pub client_ids: Vec<String>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct WavesServerConfigDB {
    pub url: String,
    pub max_connections: u32,
}

pub fn parse_config() -> Result<WavesServerConfig> {
    info!("loading CONFIG_FILE_PATH={}", CONFIG_FILE_PATH);

    let config_file = File::open(CONFIG_FILE_PATH)?;
    parse_config_file(&config_file)
}

fn parse_config_file(config_file: &File) -> Result<WavesServerConfig> {
    let config_file_reader = BufReader::new(config_file);
    let config: WavesServerConfig = serde_json::from_reader(config_file_reader)?;

    Ok(config)
}

#[cfg(test)]
mod tests {
    use anyhow::Result;
    use std::fs::File;
    use std::io::Seek;
    use std::io::SeekFrom;
    use std::io::Write;
    use tempfile::tempfile;

    #[test]
    fn test_valid_config() -> Result<()> {
        let mut config_file: File = tempfile()?;
        config_file.write_all(
            br#"{
              "address": "127.0.0.1:1",
              "auth": {
                "google": {
                  "client_ids": [
                    "test_client_id"
                  ]
                }
              },
              "db": {
                "url": "test_db_url",
                "max_connections": 3
              }
            }"#,
        )?;
        config_file.seek(SeekFrom::Start(0))?;

        let config = super::parse_config_file(&config_file)?;
        assert_eq!("127.0.0.1:1".parse(), Ok(config.address));
        assert_eq!(vec!("test_client_id"), config.auth.google.client_ids);
        assert!(config.auth.cognito.is_none());
        assert_eq!("test_db_url", config.db.url);
        assert_eq!(3_u32, config.db.max_connections);
        Ok(())
    }

    #[test]
    fn test_cognito_config() -> Result<()> {
        let mut config_file: File = tempfile()?;
        config_file.write_all(
            br#"{
              "address": "127.0.0.1:1",
              "auth": {
                "google": {
                  "client_ids": ["test_client_id"]
                },
                "cognito": {
                  "region": "us-west-2",
                  "user_pool_id": "us-west-2_test",
                  "client_ids": ["test_cognito_client_id"]
                }
              },
              "db": {
                "url": "test_db_url",
                "max_connections": 3
              }
            }"#,
        )?;
        config_file.seek(SeekFrom::Start(0))?;

        let config = super::parse_config_file(&config_file)?;
        let cognito = config.auth.cognito.expect("cognito config is set");
        assert_eq!("us-west-2", cognito.region);
        assert_eq!("us-west-2_test", cognito.user_pool_id);
        assert_eq!(vec!("test_cognito_client_id"), cognito.client_ids);
        Ok(())
    }

    #[test]
    fn test_invalid_config() -> Result<()> {
        let mut config_file: File = tempfile()?;
        write!(config_file, "{{}}")?;
        config_file.seek(SeekFrom::Start(0))?;

        let config_err = super::parse_config_file(&config_file).unwrap_err();
        let config_err_string = format!("{:?}", config_err);
        assert!(
            config_err_string.starts_with("missing field "),
            r"config err did not start with `missing field `, value was `{}`",
            config_err_string,
        );
        Ok(())
    }
}
