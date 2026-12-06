use anyhow::Context;
use anyhow::Result;
use std::net::SocketAddr;
use tokio::net::TcpStream;
use tokio::time;
use tokio::time::Duration;
use tokio::time::sleep;

const SLEEP_INTERVAL: Duration = Duration::from_millis(100);
const SERVER_TIMEOUT: Duration = Duration::from_secs(60);

/// waits for the test host to accept
/// connections, up to a hardcoded timeout
pub async fn wait_for_host(test_host: SocketAddr) -> Result<()> {
    time::timeout(SERVER_TIMEOUT, _wait_for_host(test_host))
        .await
        .context(format!("timed out waiting for test_host={}", test_host))
}

async fn _wait_for_host(test_host: SocketAddr) -> () {
    sleep(SLEEP_INTERVAL).await;
    while TcpStream::connect(test_host).await.is_err() {
        sleep(SLEEP_INTERVAL).await;
    }
}
