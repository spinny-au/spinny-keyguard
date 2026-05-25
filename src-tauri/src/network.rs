pub const MDNS_SERVICE_NAME: &str = "_keyguard._tcp.local.";
pub const LAN_PORT_DEFAULT: u16 = 52138;

pub fn host_mode_enabled() -> bool {
    false
}

pub fn client_mode_enabled() -> bool {
    false
}
