# GymGachee: native VPS deployment

This is a fork-specific deployment for ivan-s-2001/openGym, branch main.
It does not replace the upstream Docker deployment.

## Preconditions
- Existing working installation at /opt/opengym/current, service opengym.service,
  API on 127.0.0.1:8095, and Nginx HTTPS at gymgachee.duckdns.org.
- Data in /var/lib/opengym, writable only by the runtime user.
- Initial administrator already registered and temporary Nginx auth removed.
- Node/npm, git, Python 3, curl, systemd, nginx, tar, flock available.
- Sufficient free disk for two releases temporarily and one data backup.

## Install after review and merge to main
From a trusted checkout of this repository, review the script, then as root:

    bash -n contrib/gymgachee/opengym-deploy
    install -m 0755 contrib/gymgachee/opengym-deploy /usr/local/sbin/opengym-deploy
    install -m 0644 contrib/gymgachee/opengym-deploy.service /etc/systemd/system/
    install -m 0644 contrib/gymgachee/opengym-deploy.timer /etc/systemd/system/
    systemctl daemon-reload
    /usr/local/sbin/opengym-deploy

Only after a successful manual run and browser verification:

    systemctl enable --now opengym-deploy.timer
    systemctl list-timers opengym-deploy.timer
    journalctl -u opengym-deploy.service -n 100 --no-pager

The first run migrates the original real current directory to a symlink.
The script builds as the separate opengym-build user with bounded memory,
does not change the running version during the build, stops only openGym for
a consistent data backup and switch, and verifies API plus static files over
HTTPS before removing the previous release. Failure attempts code rollback
and keeps the pre-deploy data archive. No data restore is performed automatically:
a newer release could have already written data, so review compatibility first.
The timer skips a previously failed SHA until a new commit or explicit retry:

    /usr/local/sbin/opengym-deploy --retry

The latest successful pre-deploy archive is stored at
/var/lib/opengym-deploy/last-predeploy.tar.gz. This is not a substitute for
independent off-server backups. Keep this archive private.
One retained release means old hashed browser chunks may disappear after
updates; reload the page if an old tab requests a removed asset.

To pause automatic updates:
    systemctl disable --now opengym-deploy.timer

Other projects' units and Nginx configuration are not modified. The script
defers if either existing build service is active, but cannot prevent those
services starting later without a shared lock. Runtime code rollback is not
a guarantee of backward-compatible data. API/HTTP checks do not prove browser
execution or Internet routing. A changed upstream CSP or API listen statement
requires explicit review. Initial validation on the target VPS is required.
