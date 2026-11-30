use crate::auth::WavesAuth;
use crate::config::parse_config;
use crate::database::get_waves_database;
use anyhow::Result;
use tokio::sync::watch::Receiver;

mod auth;
mod config;
pub mod database;
mod http_server;
pub mod server;
pub mod ws_server;

pub async fn start_server(rx_shutdown: Receiver<bool>) -> Result<()> {
    env_logger::init();

    let config = parse_config()?;

    let db = get_waves_database(&config.db).await?;
    let auth = WavesAuth::new(&config.auth)?;

    server::serve(rx_shutdown, &config.address, auth, db).await
}
