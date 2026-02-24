# Frequently Asked Questions - Rust Server Lifecycle Manager v2

Common questions and answers about using the Rust Server Lifecycle Manager.

## General

### Q: What is Rust Server Lifecycle Manager?

A: A web-based control panel for managing Rust game servers. Features include:
- Easy server creation and configuration
- Real-time statistics and monitoring
- Automated wipe scheduling
- Backup and restore
- RCON console access
- Player management
- Multi-server support

### Q: Is it free?

A: Yes! Rust Server Lifecycle Manager is open source and free to use. See LICENSE for details.

### Q: Can I run multiple servers?

A: Yes! The panel is designed for managing many servers on a single machine. Recommended:
- 2-3 servers on 4-core, 8GB RAM
- 5-8 servers on 8-core, 16GB RAM
- Larger setups require custom clustering

### Q: Does it work on Windows?

A: Currently Linux only (Ubuntu/Debian recommended). Windows support planned for future versions.

## Installation & Setup

### Q: How long does installation take?

A: Approximately 10-15 minutes depending on:
- Internet speed (Rust server download is 15-20GB per server)
- System performance
- Number of servers created

### Q: What are the minimum system requirements?

A: 
- 4-core CPU
- 8GB RAM
- 100GB disk space
- Ubuntu 20.04+ or Debian 10+

Rust servers are resource-intensive. Each server needs:
- 2GB+ RAM
- ~20GB disk space
- 2+ CPU cores

### Q: Do I need a dedicated server?

A: No, the panel can run on:
- Virtual machines (DigitalOcean, AWS, Azure, etc.)
- Dedicated servers (OVH, Hetzner, etc.)
- Home lab/NAS

### Q: Can I install on a shared hosting?

A: Typically no. Shared hosting:
- Doesn't allow process management (RustDedicated)
- Limited disk space
- Limited RAM and CPU
- Restricted port access

### Q: How do I update the panel?

A: Updates via Git:
```bash
cd /opt/rust-panel-v2
git pull
npm install        # Update dependencies
npm run build      # Rebuild if needed
systemctl restart rust-panel-*
```

## Server Management

### Q: How do I start a server?

A: Through the portal:
1. Click server from dashboard
2. Click "Start" button
3. Wait 2-3 minutes for startup
4. Server will show "running" when ready

### Q: How long does it take to start a server?

A: 
- Stopped → Starting: 30 seconds
- Map generation: 1-2 minutes
- Total: 2-3 minutes from cold start

### Q: What happens when I wipe a server?

A: Wipe resets:
- Rust world/map
- Player bases and buildings
- Items on ground
- NPC spawns
- Monument loot

Preserved:
- Player inventory (if they respawn)
- Admin/moderator status
- Configuration settings
- Whitelist/banlist

### Q: Can I schedule automatic wipes?

A: Yes! Set wipe cadence:
- Weekly (Monday)
- Biweekly (every 2 weeks)
- Monthly (1st of month)
- Never (manual only)

### Q: How do I change server settings?

A: Click server → Settings tab:
1. Modify any configuration
2. Click "Save"
3. Choose "Save & Restart" to apply immediately
4. Or "Save Only" to apply on next restart

Changes take effect immediately or after restart depending on which option you choose.

## Backups

### Q: Are backups automatic?

A: Yes! Automatic backups happen:
- Before scheduled wipes
- Daily at configured time
- Before major updates

You can also create manual backups anytime.

### Q: How large are backups?

A: Depends on server:
- Fresh server: 2-3GB
- Active server: 5-10GB
- Large populated server: 10-20GB

### Q: Where are backups stored?

A: By default: `/opt/rust-panel-v2/backups/`

Can be configured in .env:
```
BACKUPS_PATH=/custom/path
```

### Q: How do I restore a backup?

A: Via portal:
1. Click server → Backups tab
2. Click backup
3. Click "Restore"
4. Confirm

Process:
1. Server stops
2. World files replaced
3. Server restarts
4. New world loads

### Q: Can I download backups?

A: Yes! Currently stored as .tar.gz files:
```bash
# From command line
scp user@server:/opt/rust-panel-v2/backups/backup.tar.gz .

# Extract locally
tar -xzf backup.tar.gz
```

Full download UI planned for next version.

### Q: How do I keep only recent backups?

A: Configure retention in settings (planned) or manually:
```bash
# Delete backups older than 30 days
find /opt/rust-panel-v2/backups -mtime +30 -delete
```

## Performance & Monitoring

### Q: Why is CPU usage high?

A: Common causes:
- Too many players (reduce max players)
- Weather/radiation enabled
- Many NPCs
- Building decay enabled
- Plugins (if supported)

### Q: Why is RAM usage high?

A: Reasons:
- Player count (each ~50-100MB)
- Large world size
- Many entities/items
- Memory leaks

Solutions:
- Reduce max players
- Reduce world size
- Restart server periodically
- Enable swap space

### Q: How often are stats collected?

A: Every 5 seconds:
- CPU usage
- RAM usage
- Player count
- Server uptime

Data retained for:
- 24 hours: 5-second resolution
- 7 days: 1-minute resolution (future)
- 30+ days: 1-hour resolution (future)

### Q: Can I export stats?

A: Currently no, but planned for v2.1:
- Export as CSV
- Export as JSON
- Charts download as PNG

Workaround: Query API directly and parse JSON.

## Console & Commands

### Q: How do I run RCON commands?

A: Click server → Console tab:
1. Server must be running
2. Type command in input
3. Press Enter
4. Output appears above

### Q: What commands are available?

A: Any Rust command. Common:
```
say [message]           # Server announcement
kick [player]           # Kick player
ban [playerid]          # Ban player
admin add [steamid]     # Add admin
save                    # Save world
quit                    # Stop server
```

Full list: Rust Wiki

### Q: Why is my command blocked?

A: Safety feature blocks dangerous commands:
- System-level access
- Shutdown commands
- Path traversal
- Shell injection attempts

Report if legitimate command blocked.

### Q: Can I use pipes and redirects?

A: No. Commands are simple text, not shell commands.

Each command sent directly to RCON:
```
✓ say Hello              # OK
✓ kick PlayerName        # OK
✗ say "test" && kick x  # NOT OK (pipes not supported)
```

## Players & Moderation

### Q: How do I ban a player?

A: Via portal:
1. Click server → Players tab
2. Find player
3. Click "Ban"
4. Enter reason (optional)
5. Set duration (optional for permanent)

Ban persists across restarts.

### Q: How do I unban a player?

A: Via portal:
1. Click server → Security/Bans tab
2. Find banned player
3. Click "Unban"

Player can rejoin immediately.

### Q: How do I add admins?

A: Via console:
1. Get player's Steam ID (64-bit)
2. Open console
3. Run: `admin add STEAMID`

Admin gets full control (depends on Rust settings).

### Q: Can I create a whitelist?

A: Planned for v2.1. Currently manual:
1. Keep list of Steam IDs
2. Monitor connections
3. Kick non-whitelisted players

API allows scripting custom whitelist.

## Technical

### Q: What ports does the panel use?

A: By default:
- 3000: Web portal (frontend)
- 3001: API backend
- 28015-28050: Game servers (configurable)

Can be changed in .env

### Q: What database does it use?

A: SQLite (single-file database). Advantages:
- No external service needed
- Easy backup (single file)
- Built into Linux/Mac/Windows
- Can migrate to PostgreSQL later

Database location: `/opt/rust-panel-v2/data/servers.db`

### Q: Can I use it without internet?

A: Yes! After initial setup:
- Runs locally (no cloud required)
- Can be offline indefinitely
- Only needs internet to download server updates

First-time setup needs internet for:
- Download Rust server files
- Download npm packages

### Q: Is it secure?

A: Current version (v2.0):
- No authentication (single-user)
- RCON password protected
- SQL injection prevention (parameterized queries)
- Command injection prevention (whitelist)

For production add:
- HTTPS/TLS
- Authentication (JWT)
- API keys
- Role-based access
- Audit logging

### Q: Can I access it remotely?

A: Yes! Configure:
- Firewall rules to allow 3000/3001
- Optional: Reverse proxy (Nginx)
- Optional: VPN for security

### Q: How do I enable HTTPS?

A: Use Nginx as reverse proxy:
```bash
sudo apt-get install nginx certbot python3-certbot-nginx
sudo certbot certonly --standalone -d yourdomain.com
# Configure Nginx with SSL certs
# Point to localhost:3000 and :3001
```

Full guide: INSTALL.md

## Troubleshooting

### Q: Server won't start

A: Check:
1. Disk space: `df -h /` (need ~20GB free)
2. SteamCMD: `/opt/steamcmd/steamcmd.sh +quit`
3. Ports: `sudo lsof -i :28015` (should be free)
4. Logs: `sudo journalctl -u rust-panel-backend -f`

See TROUBLESHOOTING.md for detailed steps.

### Q: Portal won't load

A: Check:
1. Backend running: `curl http://localhost:3001/health`
2. Frontend running: `sudo systemctl status rust-panel-frontend`
3. Ports open: `sudo lsof -i :3000`
4. Firewall: `sudo ufw status`

### Q: Can't connect to server

A: Verify:
1. Server running: Check portal status
2. Port open: `sudo lsof -i :28015`
3. Firewall: `sudo ufw allow 28015/tcp 28015/udp`
4. Correct port: Check server details in portal

### Q: Database errors

A: Try:
```bash
# Stop services
sudo systemctl stop rust-panel-backend

# Remove lock files
rm /opt/rust-panel-v2/data/servers.db-wal
rm /opt/rust-panel-v2/data/servers.db-shm

# Restart
sudo systemctl start rust-panel-backend
```

If still fails, see TROUBLESHOOTING.md

## Feature Requests

### Q: Can you add [feature]?

A: Planned features (v2.1+):
- User authentication/accounts
- Plugin system
- Mod support
- Advanced scheduling
- Performance monitoring
- Webhooks/integrations
- Web-based RCON editor
- Map preview
- Player analytics

Open GitHub issue to suggest or vote on features.

### Q: Can I contribute?

A: Yes! 
- Fork on GitHub
- Create feature branch
- Submit pull request
- Follow existing code style

See CONTRIBUTING.md

## Performance & Scaling

### Q: How many servers can I run?

A: Depends on hardware:
- **4-core, 8GB**: 2-3 small servers
- **8-core, 16GB**: 5-8 medium servers
- **16-core, 32GB**: 10+ servers

Each server needs:
- 2+ CPU cores
- 2GB+ RAM
- 20GB disk

Consider:
- Player count (each player = 100-200MB)
- World size (larger = more CPU)
- Update frequency (backups = I/O)

### Q: What if I need more servers?

A: Options:
1. Add more resources (larger server)
2. Run on multiple machines (planned)
3. Use managed Rust hosting (Nitrado, G-Portal)

### Q: Can I cluster across machines?

A: Currently no, but planned for v3.0:
- Separate backend from game servers
- Run servers on different machines
- Central control panel

## Support & Help

### Q: Where do I get help?

A: Resources:
1. **FAQ.md** - This document
2. **TROUBLESHOOTING.md** - Problem solving
3. **USAGE.md** - Feature guide
4. **API.md** - API reference
5. **GitHub Issues** - Report bugs
6. **GitHub Discussions** - Ask questions

### Q: How do I report a bug?

A: On GitHub:
1. Describe what happened
2. Steps to reproduce
3. System information
4. Logs from `journalctl`
5. Expected vs actual behavior

### Q: Is there a roadmap?

A: Planned features:
- v2.1: User accounts, webhooks, advanced scheduling
- v2.2: Plugin system, mod support
- v2.3: Performance monitoring, analytics
- v3.0: Multi-machine clustering, distributed architecture

See GitHub projects for detailed roadmap.

## Licensing & Legal

### Q: What license is this under?

A: MIT License - Free to use, modify, distribute

See LICENSE file.

### Q: Can I use this commercially?

A: Yes! MIT license allows commercial use:
- Run servers for profit
- Modify for your needs
- Include in commercial products

### Q: What about Rust trademark?

A: "Rust" is trademark of Facepunch Studios:
- Don't use their branding without permission
- Acknowledge Rust as their product
- Read Rust's Terms of Service

This panel is fan-made and unofficial.

## More Help?

Still have questions?
- Check all documentation in root directory
- Open GitHub issue with detailed info
- Ask in GitHub Discussions
- Join community Discord (planned)

Happy hosting! 🎮🚀
