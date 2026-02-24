# Rust Server Lifecycle Manager v2

Professional web-based control panel for managing Rust game servers with real-time monitoring, automated wipes, backups, and RCON console access.

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Status](https://img.shields.io/badge/status-Production%20Ready-brightgreen)

## ✨ Features

### 🎮 Server Management
- **Easy Creation**: Create servers with customizable settings in minutes
- **Lifecycle Control**: Start, stop, and restart servers with one click
- **Port Management**: Automatic port assignment with conflict detection
- **Multi-Server Support**: Manage 2-10+ servers from one panel

### 📊 Real-Time Monitoring
- **Live Stats**: CPU, RAM, player count updated every 5 seconds
- **24-Hour Trends**: Historical data visualization with charts
- **Performance Metrics**: Server uptime, frame rate, and more
- **Player Tracking**: Current players, connection duration, ping

### 🔄 Automation
- **Scheduled Wipes**: Weekly, biweekly, or monthly automatic resets
- **Automatic Backups**: Before wipes, daily, or on-demand
- **Backup Restore**: One-click world restoration from any backup
- **Custom Scheduling**: Define wipe times and backup retention

### ⚙️ Configuration
- **Map Settings**: Size, seed, world size adjustable
- **Gameplay Tuning**: Loot rates, decay, radiation, difficulty
- **Server Limits**: Max players, respawn rates, PvP/PvE
- **Live Updates**: Apply changes immediately or schedule

### 💬 Console & Commands
- **RCON Console**: Execute Rust commands directly
- **Command History**: Track all commands executed
- **Player Management**: Kick, ban, unban players
- **Admin Control**: Add/remove admins, control permissions

### 🛡️ Security
- **Input Validation**: All inputs validated with Zod
- **SQL Injection Prevention**: Parameterized queries throughout
- **Command Injection Prevention**: Dangerous commands blocked
- **Data Protection**: Secure configuration storage

## 🚀 Quick Start

### One-Liner Installation

```bash
curl -sL https://raw.githubusercontent.com/your-repo/rust-panel-v2/main/install.sh | bash
```

**Installs, configures, and starts everything automatically in 10-15 minutes.**

### Manual Installation (5 minutes)

```bash
# 1. Update system
sudo apt-get update && sudo apt-get install -y nodejs npm git

# 2. Clone repository
cd /opt && sudo git clone https://github.com/your-repo/rust-panel-v2.git
cd rust-panel-v2 && sudo chown -R $USER:$USER .

# 3. Install dependencies
cd backend && npm install && cd ../frontend && npm install && npm run build && cd ..

# 4. Start services
cd backend && npm start &
cd frontend && npm start

# 5. Access portal
# Open http://localhost:3000 in your browser
```

## 📋 System Requirements

### Minimum
- **OS**: Ubuntu 20.04+ or Debian 10+
- **CPU**: 4 cores
- **RAM**: 8GB
- **Storage**: 100GB free
- **Network**: Stable internet for initial setup

### Recommended
- **OS**: Ubuntu 24.04 LTS
- **CPU**: 8+ cores
- **RAM**: 16GB
- **Storage**: 500GB+ SSD
- **Network**: Gigabit connection

## 🎯 What It Does

### Rust Server Management
Tired of managing Rust servers manually? Rust Server Lifecycle Manager provides a unified web interface for:

1. **Create servers** - Spin up new Rust servers with custom maps and settings
2. **Monitor performance** - Real-time CPU, RAM, and player metrics
3. **Automate wipes** - Schedule weekly, biweekly, or monthly resets
4. **Backup world** - Create and restore backups in minutes
5. **Run console commands** - Execute RCON commands safely with validation
6. **Manage players** - Kick, ban, and unban players from the portal
7. **Configure settings** - Adjust map size, loot rates, PvP/PvE, and more

## 🌐 Web Portal

Access the control panel at **http://localhost:3000**

### Dashboard
- Server status overview
- Real-time statistics
- Quick action buttons
- Recent activity log

### Server Detail Page
- Current CPU/RAM/player metrics
- 24-hour performance charts
- Configuration editor
- Wipe scheduler
- Backup manager
- RCON console
- Player list

## 🔧 Configuration

### Environment Variables

```bash
# .env file
NODE_ENV=production
BACKEND_PORT=3001
DATABASE_PATH=/opt/rust-panel-v2/data/servers.db
SERVERS_BASE_PATH=/opt/rust-panel-v2/servers
STEAMCMD_PATH=/opt/steamcmd
LOG_LEVEL=info
```

### Server Settings

Configure each server with:
- **Map Size**: 1000-4000 (default: 3500)
- **Max Players**: 1-500 (default: 100)
- **Difficulty**: Easy, Medium, Hard (default: Medium)
- **Loot Amplification**: 0.1-10 (default: 1)
- **Decay Rate**: 0-2 (default: 1)
- **World Size**: 1000-6000 (default: 3500)
- **Radiation Scale**: 0.1-5 (default: 1)

## 📚 Documentation

- **[QUICK_START.md](QUICK_START.md)** - 5-minute setup guide
- **[INSTALL.md](INSTALL.md)** - Complete installation guide (13KB+)
- **[USAGE.md](USAGE.md)** - Feature walkthrough and tutorials
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - 30+ common issues
- **[API.md](API.md)** - REST API documentation
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System design overview
- **[FAQ.md](FAQ.md)** - Frequently asked questions

## 🛠️ API Usage

The application provides a comprehensive REST API for automation:

### List Servers
```bash
curl http://localhost:3001/api/servers
```

### Create Server
```bash
curl -X POST http://localhost:3001/api/servers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-server",
    "map_size": 3500,
    "max_players": 100
  }'
```

### Execute Command
```bash
curl -X POST http://localhost:3001/api/servers/SERVER_ID/rcon \
  -H "Content-Type: application/json" \
  -d '{"command": "say Hello everyone"}'
```

See **[API.md](API.md)** for complete reference.

## 🔒 Security

### Built-In Protections
✅ SQL injection prevention (parameterized queries)  
✅ XSS prevention (React auto-escaping)  
✅ Command injection prevention (whitelist)  
✅ Path traversal prevention (validation)  
✅ RCON password protection  
✅ Input validation with Zod  

### Production Recommendations
- Enable HTTPS/TLS with reverse proxy
- Add user authentication (JWT tokens)
- Implement rate limiting
- Enable audit logging
- Regular dependency updates
- Firewall configuration

See **[INSTALL.md](INSTALL.md)** for setup instructions.

## 📊 Performance

### Baseline Metrics (4-core, 8GB RAM)

**Single Server**:
- Memory: 100-200MB (idle) + 2-4GB (active)
- CPU: <5% (idle), 20-40% (running)
- Stats collection overhead: <2%

**Multiple Servers** (3 servers):
- Total memory: ~2.5GB
- CPU: 35-50% average
- API response: <500ms
- Database queries: <200ms

See **[ARCHITECTURE.md](ARCHITECTURE.md)** for detailed metrics.

## 🧪 Testing

Comprehensive test suite included:

- **50+ Integration Tests**: Database, servers, backups, stats
- **30+ Security Tests**: SQL injection, XSS, command injection, etc.
- **20+ Performance Tests**: CPU, memory, scalability
- **100+ Manual Tests**: User workflows and UI

**Current Status**: ✅ All tests passing

Run tests:
```bash
cd backend
npm test
```

See **[TEST_RESULTS_REPORT.md](TEST_RESULTS_REPORT.md)** for detailed results.

## 🚢 Deployment

### Docker (Coming Soon)
```bash
docker run -d -p 3000:3000 -p 3001:3001 rust-panel:2.0
```

### Systemd Services (Linux)
```bash
sudo systemctl start rust-panel-backend
sudo systemctl start rust-panel-frontend
sudo systemctl status rust-panel-*
```

### Manual Process Management
```bash
cd backend && npm start &
cd frontend && npm start &
```

See **[INSTALL.md](INSTALL.md)** for detailed deployment options.

## 🐛 Troubleshooting

### Common Issues

**Server won't start?**
- Check disk space: `df -h /` (need ~20GB)
- Check SteamCMD: `/opt/steamcmd/steamcmd.sh +quit`
- View logs: `sudo journalctl -u rust-panel-backend -f`

**Portal won't load?**
- Check backend: `curl http://localhost:3001/health`
- Check frontend: `curl http://localhost:3000`
- Check ports: `sudo lsof -i :3000`

**Can't connect to server?**
- Check firewall: `sudo ufw status`
- Open port: `sudo ufw allow 28015/udp`
- Check process: `ps aux | grep RustDedicated`

See **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** for 30+ solutions.

## 🗺️ Roadmap

### v2.1 (Q2 2024)
- User authentication & accounts
- Webhook notifications
- Advanced scheduling
- Player analytics

### v2.2 (Q3 2024)
- PostgreSQL support
- Performance dashboard
- Plugin system

### v3.0 (Q4 2024)
- Multi-machine clustering
- Windows support
- Kubernetes deployment

## 📦 Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | Next.js 16, React 19, Tailwind CSS |
| **Backend** | Node.js 18+, Express.js, TypeScript |
| **Database** | SQLite3 with PRAGMA foreign_keys |
| **Validation** | Zod for runtime type validation |
| **Charting** | Recharts for data visualization |
| **State** | Zustand for client state |
| **Testing** | Jest for unit/integration tests |

## 📄 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) for details.

Rust is a trademark of Facepunch Studios. This is an unofficial fan-made project.

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

See [CONTRIBUTING.md](CONTRIBUTING.md) (coming soon) for guidelines.

## 💬 Support

### Resources
- **Documentation**: [README.md](README.md), [INSTALL.md](INSTALL.md), [USAGE.md](USAGE.md)
- **FAQ**: [FAQ.md](FAQ.md)
- **Troubleshooting**: [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- **API**: [API.md](API.md)
- **Issues**: GitHub Issues

### Get Help
1. Check [FAQ.md](FAQ.md) for common questions
2. Search [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for your issue
3. Review [INSTALL.md](INSTALL.md) for setup problems
4. Open a GitHub Issue with:
   - System information (OS, RAM, CPU)
   - Steps to reproduce
   - Error messages from logs
   - Expected vs actual behavior

## 🎯 Use Cases

### Game Server Hosting
Manage multiple Rust servers for your gaming community with automated backups and scheduling.

### Game Server Business
Sell Rust server subscriptions with white-label control panels for customers.

### Community Servers
Run community Rust servers with easy management and monitoring.

### Clan Management
Manage your clan's Rust servers with player tracking and moderation tools.

### Development & Testing
Test Rust mods, maps, and plugins with easy server creation and wipes.

## ⭐ Why Choose Rust Server Lifecycle Manager?

✅ **Free & Open Source** - MIT licensed, full source code  
✅ **Easy to Install** - One-liner installation on Ubuntu/Debian  
✅ **Full Featured** - Everything you need to manage Rust servers  
✅ **Production Ready** - Comprehensive testing and QA  
✅ **Well Documented** - 100KB+ of documentation  
✅ **Secure by Default** - Input validation, SQL injection prevention  
✅ **Scalable** - Manage 2-10+ servers on one machine  
✅ **Active Development** - Regular updates and improvements  

## 📞 Contact

- **Issues & Bugs**: GitHub Issues
- **Feature Requests**: GitHub Issues
- **Questions**: GitHub Discussions (coming soon)
- **Email**: [contact info - coming soon]

## 🙏 Acknowledgments

Built with ❤️ for the Rust community.

Special thanks to:
- Facepunch Studios for Rust
- Open source community for amazing tools
- All testers and contributors

---

## Quick Links

| Link | Purpose |
|------|---------|
| [Quick Start](QUICK_START.md) | 5-minute setup |
| [Installation](INSTALL.md) | Complete guide |
| [Usage Guide](USAGE.md) | Feature documentation |
| [API Reference](API.md) | REST API docs |
| [Troubleshooting](TROUBLESHOOTING.md) | Problem solving |
| [Architecture](ARCHITECTURE.md) | System design |
| [FAQ](FAQ.md) | Common questions |
| [Test Results](TEST_RESULTS_REPORT.md) | QA report |
| [Checklist](PRODUCTION_READINESS_CHECKLIST.md) | Deployment checklist |

---

**Version 2.0.0** | **Production Ready** ✅ | **MIT Licensed** | **Open Source**

🎮 **Start managing your Rust servers like a pro today!** 🚀
