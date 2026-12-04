// Run with: node src/sim/linux/__tests__/scenarios.test.ts   (Node >= 22.18, native TS type stripping)
import { createLinuxState, createShell, linuxApi, Interrupt, type TermIO, type EditRequest, type LinuxState } from '../engine.ts'

let failures = 0
function check(name: string, cond: boolean, extra = '') {
  if (cond) console.log('  ok   ' + name)
  else {
    failures++
    console.log('  FAIL ' + name + (extra ? '\n' + extra : ''))
  }
}

function setup(extraPackages: string[] = []) {
  return createLinuxState({
    hostname: 'serwer',
    users: [
      { name: 'administrator', password: 'zaq1@WSX', sudo: true },
      { name: 'uczen', password: 'uczen123', sudo: false },
    ],
    rootPassword: 'root',
    interfaces: [
      { name: 'enp0s3', mac: '08:00:27:aa:bb:01' },
      { name: 'enp0s8', mac: '08:00:27:aa:bb:02' },
    ],
    extraDisks: [{ dev: 'sdb', sizeMB: 10240 }],
    packages: ['isc-dhcp-server', ...extraPackages],
  })
}

function harness(st: LinuxState, user?: string) {
  const h = {
    out: '',
    inputs: [] as string[],
    edits: [] as string[],
    state: st,
    async run(cmd: string, ...inputs: string[]) {
      h.out = ''
      h.inputs.push(...inputs)
      await sh.runLine(cmd)
      // eslint-disable-next-line no-control-regex
      return h.out.replace(/\x1b\[[0-9;]*[mK]/g, '')
    },
  }
  const io: TermIO = {
    write: (s) => {
      h.out += s
    },
    readLine: async (prompt) => {
      h.out += prompt
      const v = h.inputs.shift()
      if (v === undefined) throw new Interrupt()
      return v
    },
    edit: async (req: EditRequest) => {
      const text = h.edits.shift()
      if (text !== undefined) h.out += req.save(text).msg + '\n'
    },
    sleep: async () => {},
    aborted: () => false,
    clear: () => {},
  }
  const sh = createShell(st, io, (s) => {
    h.state = JSON.parse(JSON.stringify(s))
  }, undefined, user)
  return h
}

const NETPLAN = `network:
  version: 2
  ethernets:
    enp0s3:
      dhcp4: false
      addresses:
        - 90.90.0.3/29
      routes:
        - to: default
          via: 90.90.0.1
    enp0s8:
      dhcp4: false
      addresses: [10.80.0.2/24]
      nameservers:
        addresses: [10.80.0.2]
`
const DHCPD = `authoritative;
subnet 10.80.0.0 netmask 255.255.255.0 {
  range 10.80.0.10 10.80.0.30;
  option routers 10.80.0.2;
  option domain-name-servers 10.80.0.2;
  option domain-name "egzamin.edu";
  option broadcast-address 10.80.0.255;
  default-lease-time 3600;
  max-lease-time 10800;
}
`

// ---------------------------------------------------------------- scenario 1
console.log('Scenario 1: netplan')
const st = setup()
const h = harness(st)
h.edits.push(NETPLAN)
let o = await h.run('sudo nano /etc/netplan/50-cloud-init.yaml', 'zaq1@WSX')
check('sudo asks for password', o.includes('[sudo] password for administrator:'), o)
check('nano saved file', o.includes('[ Wrote 15 lines ]'), o)
o = await h.run('sudo netplan apply')
check('netplan apply without errors', !/Error|Invalid/.test(o), o)
o = await h.run('ip a')
check('ip a shows 90.90.0.3/29', o.includes('inet 90.90.0.3/29 brd 90.90.0.7 scope global enp0s3'), o)
check('ip a shows 10.80.0.2/24', o.includes('inet 10.80.0.2/24 brd 10.80.0.255 scope global enp0s8'), o)
o = await h.run('ip r')
check('ip r shows default route', o.includes('default via 90.90.0.1 dev enp0s3 proto static'), o)
check('api default gateway', linuxApi(h.state).defaultGateway() === '90.90.0.1')
check('api dns', linuxApi(h.state).interfaces().find((i) => i.name === 'enp0s8')?.dns.join() === '10.80.0.2')
// YAML error: tab + bad indentation
h.edits.push(NETPLAN.replace('      dhcp4: false\n      addresses: [10.80', '      dhcp4: false\n\taddresses: [10.80'))
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
o = await h.run('sudo netplan apply')
check('netplan tab error', /50-cloud-init.yaml:13:0: Invalid YAML/.test(o), o)
h.edits.push(NETPLAN.replace('      addresses: [10.80.0.2/24]', '       addresses: [10.80.0.2/24]'))
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
o = await h.run('sudo netplan apply')
check('netplan indentation error', /yaml:13:\d+: Invalid YAML: mapping values are not allowed in this context/.test(o), o)
h.edits.push(NETPLAN.replace('addresses: [10.80.0.2/24]', 'adresses: [10.80.0.2/24]'))
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
o = await h.run('sudo netplan apply')
check("netplan unknown key error", o.includes("Error in network definition: unknown key 'adresses'"), o)
h.edits.push(NETPLAN)
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
o = await h.run('sudo netplan apply')
check('netplan apply ok again', !/Error|Invalid/.test(o), o)

// static routes: netplan is persistent, runtime `ip route` is not
const NP_STATIC = NETPLAN.replace('          via: 90.90.0.1\n', '          via: 90.90.0.1\n        - to: 192.168.77.0/24\n          via: 90.90.0.1\n')
h.edits.push(NP_STATIC)
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
o = await h.run('sudo netplan apply')
check('netplan static route apply', !/Error|Invalid/.test(o), o)
o = await h.run('ip r')
check('ip r shows netplan static route', o.includes('192.168.77.0/24 via 90.90.0.1 dev enp0s3 proto static'), o)
o = await h.run('sudo ip route add 172.31.0.0/16 via 90.90.0.1')
check('ip route add silent', o.trim() === '', o)
o = await h.run('ip route show')
check('ip route show shows runtime route', o.includes('172.31.0.0/16 via 90.90.0.1 dev enp0s3 proto boot'), o)
o = await h.run('sudo ip route del 172.31.0.0/16 via 90.90.0.1')
check('ip route del silent', o.trim() === '', o)
check('runtime route deleted', !(await h.run('ip r')).includes('172.31.0.0/16'))
await h.run('sudo ip route add 172.31.0.0/16 via 90.90.0.1')
await h.run('sudo reboot')
h.inputs.push('zaq1@WSX')
o = await h.run('ip r')
check('netplan route survives reboot', o.includes('192.168.77.0/24 via 90.90.0.1 dev enp0s3 proto static'), o)
check('runtime route is lost after reboot', !o.includes('172.31.0.0/16'), o)
h.edits.push(NP_STATIC.replace('        - to: 192.168.77.0/24\n          via: 90.90.0.1\n', '        - to: 192.168.77.0/24\n'))
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
o = await h.run('sudo netplan generate')
check('netplan route without via is a validation error', o.includes("route must include both a 'to' and 'via' IP"), o)
h.edits.push(NP_STATIC.replace('via: 90.90.0.1\n        - to:', 'via: 90.90.0.999\n        - to:'))
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
o = await h.run('sudo netplan generate')
check('netplan invalid via is a validation error', o.includes("invalid IPv4 address '90.90.0.999'"), o)
h.edits.push(NETPLAN.replace('      routes:\n        - to: default\n          via: 90.90.0.1\n', '      gateway4: 90.90.0.1\n'))
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
o = await h.run('sudo netplan apply')
check('legacy gateway4 accepted with deprecation warning', o.includes('`gateway4` has been deprecated') && !/Error in network definition/.test(o), o)
check('legacy gateway4 becomes the default route', (await h.run('ip r')).includes('default via 90.90.0.1 dev enp0s3 proto static'))
h.edits.push(NP_STATIC)
await h.run('sudo nano /etc/netplan/50-cloud-init.yaml')
await h.run('sudo netplan apply')

// ---------------------------------------------------------------- scenario 2
console.log('Scenario 2: isc-dhcp-server')
h.edits.push(DHCPD)
await h.run('sudo nano /etc/dhcp/dhcpd.conf')
o = await h.run(`sudo sed -i 's/^INTERFACESv4=""/INTERFACESv4="enp0s8"/' /etc/default/isc-dhcp-server`)
o = await h.run('grep INTERFACESv4 /etc/default/isc-dhcp-server')
check('INTERFACESv4 set', o.includes('INTERFACESv4="enp0s8"'), o)
o = await h.run('sudo systemctl restart isc-dhcp-server')
check('restart ok (no output)', o.trim() === '', o)
o = await h.run('systemctl status isc-dhcp-server')
check('status active (running)', o.includes('active (running)'), o)
let api = linuxApi(h.state)
check('api serviceActive', api.serviceActive('isc-dhcp-server'))
const subs = api.dhcpSubnets()
check(
  'api dhcpSubnets',
  !!subs &&
    subs.length === 1 &&
    subs[0].subnet === '10.80.0.0' &&
    subs[0].netmask === '255.255.255.0' &&
    subs[0].rangeStart === '10.80.0.10' &&
    subs[0].rangeEnd === '10.80.0.30' &&
    subs[0].routers === '10.80.0.2' &&
    subs[0].dns?.join() === '10.80.0.2' &&
    subs[0].domain === 'egzamin.edu' &&
    subs[0].broadcast === '10.80.0.255' &&
    subs[0].defaultLease === 3600 &&
    subs[0].maxLease === 10800 &&
    subs[0].authoritative === true,
  JSON.stringify(subs),
)
check('api dhcpInterfaces', api.dhcpInterfaces().join() === 'enp0s8')
o = await h.run('ss -tulpn')
check('ss shows dhcpd on 67 (as non-root without process)', /udp\s+UNCONN.*0\.0\.0\.0:67/.test(o), o)
h.edits.push(DHCPD.replace('range 10.80.0.10 10.80.0.30;', 'range 10.80.0.10 10.80.0.30'))
await h.run('sudo nano /etc/dhcp/dhcpd.conf')
o = await h.run('sudo systemctl restart isc-dhcp-server')
check('restart fails', o.includes('Job for isc-dhcp-server.service failed'), o)
o = await h.run('systemctl status isc-dhcp-server')
check('status failed with line number', o.includes('failed') && o.includes('/etc/dhcp/dhcpd.conf line 4: semicolon expected.'), o)
api = linuxApi(h.state)
check('api serviceActive false', !api.serviceActive('isc-dhcp-server') && api.dhcpSubnets() === null)
o = await h.run('dhcpd -t')
check('dhcpd -t reports error', o.includes('line 4: semicolon expected.'), o)
// no subnet for interface
h.edits.push(DHCPD.replace(/10\.80\.0\./g, '10.81.0.'))
await h.run('sudo nano /etc/dhcp/dhcpd.conf')
o = await h.run('sudo systemctl start isc-dhcp-server')
o = await h.run('sudo journalctl -u isc-dhcp-server')
check('No subnet declaration message', o.includes('No subnet declaration for enp0s8 (10.80.0.2).') && o.includes('Not configured to listen on any interfaces!'), o)
h.edits.push(DHCPD)
await h.run('sudo nano /etc/dhcp/dhcpd.conf')
o = await h.run('sudo systemctl restart isc-dhcp-server && systemctl is-active isc-dhcp-server')
check('restart ok again', o.trim() === 'active', o)

// ---------------------------------------------------------------- scenario 3
console.log('Scenario 3: script with loop + parameters')
const SCRIPT = `#!/bin/bash
for i in {1..5}
do
  useradd -m -d /home/$2$i $1$i
done
`
await h.run('cd')
await h.run('mkdir ~/skrypty_admina')
h.edits.push(SCRIPT)
await h.run('nano ~/skrypty_admina/konta.sh')
await h.run('chmod 710 ~/skrypty_admina/konta.sh')
await h.run('cd ~/skrypty_admina')
o = await h.run('./konta.sh uczen 3TI')
check('non-root run fails with permission error', o.includes('useradd: Permission denied.'), o)
o = await h.run('sudo ./konta.sh uczen 3TI')
check('sudo script run silent', o.trim() === '', o)
api = linuxApi(h.state)
for (let i = 1; i <= 5; i++) {
  const u = api.users().find((x) => x.name === 'uczen' + i)
  check(`user uczen${i} with home /home/3TI${i}`, !!u && u.home === `/home/3TI${i}` && api.file(`/home/3TI${i}`)?.type === 'dir', JSON.stringify(u))
}
check('file mode 0o710', api.file('/home/administrator/skrypty_admina/konta.sh')?.mode === 0o710)
check('home owned by user', api.file('/home/3TI2')?.owner === 'uczen2')
const hist = api.history()
check('history has exact commands', ['mkdir ~/skrypty_admina', 'chmod 710 ~/skrypty_admina/konta.sh', 'sudo ./konta.sh uczen 3TI'].every((c) => hist.includes(c)), hist.join('\n'))
o = await h.run('ls -l konta.sh')
check('ls -l shows -rwx--x---', o.includes('-rwx--x--- 1 administrator administrator'), o)
o = await h.run('cat /etc/passwd | grep uczen | wc -l')
check('pipe grep|wc', o.trim() === '6', o)
o = await h.run('getent passwd uczen3')
check('getent passwd', o.startsWith('uczen3:x:'), o)
o = await h.run('bash konta.sh a b')
check('bash script.sh as user -> permission errors', o.includes('useradd: Permission denied.'), o)
// C-style loop, while, if/elif, arithmetic, read, functions
const S2 = `#!/bin/bash
suma=0
for ((i=1; i<=5; i++)); do
  suma=$((suma + i))
done
echo "suma=$suma"
n=3
while [ $n -gt 0 ]; do
  echo -n "$n "
  n=$((n-1))
done
echo
if [ "$1" = "a" ]; then echo jeden
elif [ -z "$1" ]; then echo pusty
else echo inny; fi
[ -d /etc ] && echo katalog
for f in $(seq 1 3); do printf '%02d\\n' $f; done
echo "args: $# $@"
exit 3
`
h.edits.push(S2)
await h.run('nano /tmp/t.sh')
o = await h.run('bash /tmp/t.sh a b c; echo "status=$?"')
check('script language subset', o === 'suma=15\n3 2 1 \njeden\nkatalog\n01\n02\n03\nargs: 3 a b c\nstatus=3\n', JSON.stringify(o))
o = await h.run('sh /tmp/t.sh')
check('elif branch', o.includes('pusty'), o)
o = await h.run('./brak.sh')
check('missing script', o.includes('bash: ./brak.sh: No such file or directory'), o)
o = await h.run('/tmp/t.sh')
check('no x permission', o.includes('bash: /tmp/t.sh: Permission denied'), o)
h.edits.push('#!/bin/bash\nfor i in 1 2\ndo\n  echo $i\n')
await h.run('nano /tmp/bad.sh')
o = await h.run('bash /tmp/bad.sh')
check('syntax error unexpected EOF', o.includes('/tmp/bad.sh: line 5: syntax error: unexpected end of file'), o)

// ---------------------------------------------------------------- scenario 4
console.log('Scenario 4: permission errors')
o = await h.run('useradd x')
check('useradd as administrator without sudo', o === 'useradd: Permission denied.\nuseradd: cannot lock /etc/passwd; try again later.\n', JSON.stringify(o))
const h2 = harness(h.state, 'uczen')
o = await h2.run('useradd x')
check('useradd as uczen', o.includes('useradd: Permission denied.'), o)
o = await h2.run('sudo useradd x', 'uczen123')
check('uczen not in sudoers', o.includes('uczen is not in the sudoers file.'), o)
o = await h2.run('touch /etc/plik')
check('touch /etc denied', o.includes("touch: cannot touch '/etc/plik': Permission denied"), o)
o = await h2.run('echo x > /etc/plik')
check('redirect denied', o.includes('bash: /etc/plik: Permission denied'), o)
o = await h2.run('cat /etc/shadow')
check('cat shadow denied', o.includes('cat: /etc/shadow: Permission denied'), o)
o = await h2.run('apt install mc')
check('apt denied', o.includes('are you root?'), o)
o = await h2.run('ls /root')
check('ls /root denied', o.includes("ls: cannot open directory '/root': Permission denied"), o)
o = await h2.run('xyz')
check('command not found', o.includes('xyz: command not found'), o)
o = await h2.run('ifconfig')
check('ifconfig hint', o.includes("Command 'ifconfig' not found, but can be installed with:"), o)
o = await h2.run('mount /dev/sdb1 /mnt')
check('mount denied', o.includes('must be superuser'), o)

// ---------------------------------------------------------------- extras
console.log('Extras: disks, archives, users, misc')
o = await h.run('sudo fdisk /dev/sdb', 'n', 'p', '1', '', '', 'w')
check('fdisk created partition', o.includes('Created a new partition 1') && o.includes('The partition table has been altered.'), o)
o = await h.run('sudo mkfs.ext4 /dev/sdb1')
check('mkfs.ext4', o.includes('Writing superblocks and filesystem accounting information: done'), o)
await h.run('sudo mkdir /mnt/dane')
o = await h.run('sudo mount /dev/sdb1 /mnt/dane && df -h | grep sdb1')
check('mount + df', o.includes('/dev/sdb1') && o.includes('/mnt/dane'), o)
o = await h.run('echo "/dev/sdb1 /mnt/dane ext4 defaults 0 2" | sudo tee -a /etc/fstab')
await h.run('sudo umount /mnt/dane')
o = await h.run('sudo mount -a; lsblk | grep sdb1')
check('mount -a from fstab', o.includes('/mnt/dane'), o)
o = await h.run('cd /tmp && mkdir -p a/b && echo hej > a/b/p.txt && tar -czvf a.tar.gz a && rm -r a && tar -xzvf a.tar.gz && cat a/b/p.txt')
check('tar roundtrip', o.trim().endsWith('hej'), o)
o = await h.run('sudo groupadd uczniowie && sudo usermod -aG uczniowie uczen1 && groups uczen1')
check('groupadd/usermod -aG', o.trim() === 'uczen1 : uczen1 uczniowie', o)
o = await h.run('sudo passwd uczen1', 'abc', 'abc')
check('passwd as root', o.includes('passwd: password updated successfully') && linuxApi(h.state).users().find((u) => u.name === 'uczen1')?.hasPassword === true, o)
o = await h.run('sudo userdel -r uczen5; ls /home')
check('userdel -r', !o.includes('3TI5'), o)
o = await h.run('chmod u+x,g-w,o=r /tmp/t.sh && stat -c %a /tmp/t.sh')
check('symbolic chmod', o.trim() === '744', o)
o = await h.run('sudo -i')
o = await h.run('whoami; pwd')
check('sudo -i root shell', o === 'root\n/root\n', o)
o = await h.run('exit')
o = await h.run('whoami')
check('exit back', o === 'administrator\n', o)
o = await h.run('su -', 'root')
o = await h.run('id -u')
check('su - with root password', o.trim() === '0', o)
await h.run('exit')
o = await h.run('echo $(echo a b | tr a-z A-Z) `whoami` ${HOME:-x} "$USER" \'$USER\'')
check('substitutions & quoting', o === 'A B administrator /home/administrator administrator $USER\n', o)
o = await h.run('ls /etc/netplan/*.yaml')
check('glob', o.trim() === '/etc/netplan/50-cloud-init.yaml', o)
o = await h.run('cat /nope 2>/dev/null || echo fallback')
check('2>/dev/null and ||', o === 'fallback\n', o)
o = await h.run('ping -c 2 10.80.0.2')
check('ping own address', o.includes('2 packets transmitted, 2 received, 0% packet loss'), o)
o = await h.run('ping -c 2 10.80.0.50')
check('ping unreachable host (no network)', o.includes('100% packet loss'), o)
o = await h.run('sudo apt install apache2', '')
check('apt install apache2', o.includes('Setting up apache2') && linuxApi(h.state).serviceActive('apache2'), o.slice(-400))
o = await h.run('curl -s localhost | head -3')
check('curl apache', o.includes('<html>'), o)
o = await h.run("awk -F: '$3>=1000 && $3<60000 {print $1}' /etc/passwd | sort | head -3")
check('awk', o === 'administrator\nuczen\nuczen1\n', o)
o = await h.run('x=5; if (( x > 3 )); then echo big; fi; [[ $x == 5 && -n $x ]] && echo ok')
check('(( )) and [[ ]]', o === 'big\nok\n', o)
o = await h.run('cat <<EOF\nline $x\nEOF')
check('heredoc', o === 'line 5\n', o)
o = await h.run('for i in a b\n')
o = await h.run('do echo $i')
o = await h.run('done')
check('multi-line interactive', o === 'a\nb\n', o)
check('history multi-line joined', linuxApi(h.state).history().includes('for i in a b; do echo $i; done'), linuxApi(h.state).history().slice(-3).join('\n'))
o = await h.run('crontab -l')
check('crontab -l empty', o.includes('no crontab for administrator'), o)
o = await h.run('sudo hostnamectl set-hostname srv01 && hostname')
check('hostnamectl', o.trim() === 'srv01', o)

// ---------------------------------------------------------------- scenario 5: apache2 config, account aging, hw tools
console.log('\n# scenario 5: apache2 / aging / hardware')
{
  const st5 = createLinuxState({
    hostname: 'www',
    users: [{ name: 'administrator', password: 'zaq1@WSX', sudo: true }],
    rootPassword: 'root',
    interfaces: [{ name: 'enp0s3', mac: '08:00:27:aa:bb:05' }],
    packages: ['apache2', 'smartmontools'],
  })
  const w = harness(st5)
  let o = await w.run('sudo apache2ctl configtest', 'zaq1@WSX')
  check('configtest ok', o.includes('Syntax OK') && o.includes('AH00558'), o)
  check('envvars user', (await w.run('grep APACHE_RUN_USER /etc/apache2/envvars')).includes('www-data'))
  await w.run('sudo mkdir /www && echo "<p>Strona</p>" | sudo tee /www/index.html >/dev/null')
  await w.run("sudo sed -i 's#/var/www/html#/www#' /etc/apache2/sites-available/000-default.conf")
  o = await w.run('curl -s localhost')
  check('config not applied before restart', o.includes('It works!'), o)
  await w.run('sudo systemctl restart apache2')
  o = await w.run('curl -s -I localhost')
  check('403 without <Directory> grant', o.includes('403 Forbidden'), o)
  await w.run('printf "<Directory /www>\\n\\tRequire all granted\\n</Directory>\\n" | sudo tee -a /etc/apache2/apache2.conf >/dev/null')
  await w.run("sudo sed -i 's/^Listen 80$/Listen 8080/' /etc/apache2/ports.conf && sudo sed -i 's/\\*:80>/*:8080>/' /etc/apache2/sites-available/000-default.conf")
  await w.run('sudo systemctl reload apache2')
  o = await w.run('curl -s localhost:8080')
  check('docroot /www on 8080', o === '<p>Strona</p>\n', o)
  o = await w.run('curl -s localhost')
  check('port 80 closed', o === '', o)
  check('ss shows 8080', (await w.run('ss -tln')).includes('*:8080'))
  await w.run('sudo chmod 700 /www')
  check('403 when www-data cannot enter', (await w.run('curl -sI localhost:8080')).includes('403'))
  await w.run('sudo chmod 755 /www')
  await w.run('echo "<VirtualHost *:8080>" | sudo tee /etc/apache2/sites-available/zly.conf >/dev/null')
  o = await w.run('sudo a2ensite zly')
  check('a2ensite', o.includes('Enabling site zly.') && !!w.state.fs['/etc/apache2/sites-enabled/zly.conf'], o)
  o = await w.run('sudo systemctl restart apache2')
  check('broken config -> restart fails', o.includes('Job for apache2.service failed') && w.state.services.apache2.active === 'failed', o)
  o = await w.run('sudo apache2ctl -t')
  check('configtest error', o.includes('AH00526') && o.includes('was not closed'), o)
  o = await w.run('sudo a2dissite zly && sudo systemctl start apache2 && systemctl is-active apache2')
  check('a2dissite + start', o.trim().endsWith('active') && !o.includes('inactive'), o)
  o = await w.run('echo "DocumentRot /x" | sudo tee /etc/apache2/conf-enabled/typo.conf >/dev/null; sudo apache2ctl configtest')
  check('unknown directive', o.includes("Invalid command 'DocumentRot'"), o)
  await w.run('sudo rm /etc/apache2/conf-enabled/typo.conf')

  await w.run('printf "a 80\\nb\\n" > /tmp/s.txt')
  await w.run("sed -i -e 's/a/A/' -e 's/80/8080/' /tmp/s.txt")
  check('sed -i -e -e', w.state.fs['/tmp/s.txt'].c === 'A 8080\nb\n', w.state.fs['/tmp/s.txt'].c)
  await w.run("sed -i.bak 's/b/B/' /tmp/s.txt")
  check('sed -i.bak backup', w.state.fs['/tmp/s.txt.bak']?.c === 'A 8080\nb\n' && w.state.fs['/tmp/s.txt'].c === 'A 8080\nB\n')
  o = await w.run('sed -q 1 /tmp/s.txt')
  check('sed invalid option', o.includes("sed: invalid option -- 'q'"), o)

  await w.run('sudo useradd -m -e 2029-02-15 egzamin')
  o = await w.run('sudo chage -l egzamin')
  check('useradd -e', o.includes('Account expires\t\t\t\t\t\t: Feb 15, 2029'), o)
  o = await w.run('sudo useradd -e 15.02.2029 zly')
  check('useradd bad date', o.includes("useradd: invalid date '15.02.2029'"), o)
  o = await w.run('sudo passwd -n 4 egzamin')
  check('passwd -n', o.includes('password expiry information changed') && (await w.run('sudo grep ^egzamin: /etc/shadow')).split(':')[3] === '4', o)
  o = await w.run('dmidecode -t memory')
  check('dmidecode needs root', o.includes('Permission denied'), o)
  o = await w.run('sudo dmidecode -t 17 | grep -E "Size|Speed:"')
  check('dmidecode memory', o.includes('Size: 4 GB') && o.includes('Speed: 2666 MT/s'), o)
  o = await w.run('sudo smartctl -A /dev/sda > ~/SMART.txt; grep -c Raw_Read_Error_Rate ~/SMART.txt')
  check('smartctl to file', o.trim() === '1', o)
}

// ---------------------------------------------------------------- NetworkManager (nmcli)
console.log('NetworkManager (nmcli)')
{
  const { nmDefault } = await import('../cmd_nmcli.ts')
  const srv = harness(setup())
  let o = await srv.run('nmcli con show')
  check('nmcli absent on a server', o.includes("Command 'nmcli' not found"), o)
  const st = setup()
  nmDefault(st)
  const w = harness(st)
  o = await w.run('nmcli con show')
  check('nmcli con show lists Wired connection 1', /Wired connection 1\s+\S+\s+ethernet\s+enp0s3/.test(o), o)
  o = await w.run('nmcli con mod "Wired connection 1" connection.id IP_PC')
  check('rename profile', o === '' && !!w.state.nm?.conns.find((c) => c.id === 'IP_PC'), o)
  o = await w.run('nmcli con mod IP_PC ipv4.method manual')
  check('manual without address fails', o.includes("cannot be empty for 'method=manual'"), o)
  o = await w.run('nmcli con mod IP_PC ipv4.method manual ipv4.addresses 192.168.16.15/24 ipv4.gateway 192.168.16.1 ipv4.dns "8.8.8.8 8.8.4.4"')
  check('modify static', o === '', o)
  o = await w.run('nmcli connection up IP_PC')
  check('con up', o.includes('successfully activated'), o)
  o = await w.run('ip -4 a show enp0s3')
  check('address applied', o.includes('192.168.16.15/24'), o)
  o = await w.run('ip route')
  check('gateway applied', o.includes('default via 192.168.16.1 dev enp0s3'), o)
  o = await w.run('nmcli dev status')
  check('device status', /enp0s3\s+ethernet\s+connected\s+IP_PC/.test(o), o)
  o = await w.run('sudo cat /etc/NetworkManager/system-connections/IP_PC.nmconnection', 'zaq1@WSX')
  check('profile file', o.includes('id=IP_PC') && o.includes('address1=192.168.16.15/24,192.168.16.1') && o.includes('dns=8.8.8.8;8.8.4.4;'), o)
  o = await w.run('nmcli -p con show IP_PC | grep ipv4.dns')
  check('show profile', o.includes('8.8.8.8,8.8.4.4'), o)
  o = await w.run('nmcli con mod IP_PC +ipv4.dns 1.1.1.1')
  check('+ipv4.dns', w.state.nm!.conns[0].dns.length === 3, o)
  o = await w.run('nmcli con mod brak connection.id X')
  check('unknown profile', o.includes("unknown connection 'brak'"), o)
}

// ---------------------------------------------------------------- session resume
console.log('Session resume (cwd, su stack, variables)')
{
  const r = harness(setup())
  await r.run('cd /etc; export ZMIENNA=42; alias ll2="ls -l"')
  await r.run('sudo -i', 'zaq1@WSX')
  await r.run('cd /var/log')
  check('session saved in state', r.state.session?.procs.length === 2 && r.state.session.procs[1].cwd === '/var/log', JSON.stringify(r.state.session?.procs.map((p) => p.cwd)))
  // a new shell over the saved state continues where the old one stopped
  const io2: TermIO = { write: () => {}, readLine: async () => null, edit: async () => {}, sleep: async () => {}, aborted: () => false, clear: () => {} }
  const sh2 = createShell(JSON.parse(JSON.stringify(r.state)), io2, () => {}, undefined, undefined, true)
  check('resumed as root in /var/log', sh2.cur.user === 'root' && sh2.cur.cwd === '/var/log', `${sh2.cur.user} ${sh2.cur.cwd}`)
  check('resumed session id', sh2.sessionId === r.state.session?.id)
  check('outer shell kept cwd + vars', sh2.sessions[0].cwd === '/etc' && sh2.sessions[0].vars.ZMIENNA === '42' && sh2.sessions[0].exported.has('ZMIENNA') && sh2.sessions[0].aliases.ll2 === 'ls -l')
  const sh3 = createShell(JSON.parse(JSON.stringify(r.state)), io2, () => {}, undefined, undefined, false)
  check('no resume → fresh login', sh3.sessions.length === 1 && sh3.cur.user === 'administrator' && sh3.cur.cwd === '/home/administrator' && sh3.sessionId !== r.state.session?.id)
  const sh4 = createShell(JSON.parse(JSON.stringify(r.state)), io2, () => {}, undefined, 'uczen', true)
  check('other login user → fresh login', sh4.sessions.length === 1 && sh4.cur.user === 'uczen')
}

// ---------------------------------------------------------------- net-tools route(8)
console.log('net-tools route')
{
  const r = harness(setup(['net-tools']))
  r.edits.push(NETPLAN.replace('          via: 90.90.0.1\n', '          via: 90.90.0.1\n        - to: 192.168.77.0/24\n          via: 90.90.0.1\n'))
  await r.run('sudo nano /etc/netplan/50-cloud-init.yaml', 'zaq1@WSX')
  await r.run('sudo netplan apply')
  await r.run('sudo ip route add 172.31.0.0/16 via 90.90.0.1')
  const ro = await r.run('route -n')
  check('route -n shows numeric static routes', ro.includes('Kernel IP routing table') && /192\.168\.77\.0\s+90\.90\.0\.1\s+255\.255\.255\.0\s+UG/.test(ro) && /172\.31\.0\.0\s+90\.90\.0\.1\s+255\.255\.0\.0\s+UG/.test(ro), ro)
}

// ---------------------------------------------------------------- fidelity U3: real Ubuntu 24.04 output formats
console.log('Fidelity U3: Ubuntu 24.04 output formats')
{
  const r = harness(setup(['apache2', 'samba', 'openssh-server']))
  // systemctl --failed: only failed units + count line
  await r.run('sudo useradd jan', 'zaq1@WSX')
  let o = await r.run('systemctl --failed')
  check('systemctl --failed shows only failed units', o.includes('isc-dhcp-server.service') && !o.includes('ssh.service'), o)
  check('systemctl --failed count line', /\n1 loaded units listed\./.test(o), o)
  // sysv unit enable: prints systemd-sysv-install lines, no symlink
  o = await r.run('sudo systemctl disable isc-dhcp-server')
  check('sysv disable prints systemd-sysv-install lines', o.includes('Executing: /usr/lib/systemd/systemd-sysv-install disable isc-dhcp-server') && !o.includes('Removed'), o)
  o = await r.run('sudo systemctl enable isc-dhcp-server')
  check('sysv enable prints systemd-sysv-install lines', o.includes('Synchronizing state of isc-dhcp-server.service with SysV service script') && o.includes('systemd-sysv-install enable isc-dhcp-server'), o)
  check('sysv enable prints no symlink line', !o.includes('Created symlink'), o)
  // native unit enable: Created symlink only when previously disabled
  await r.run('sudo systemctl disable ssh')
  o = await r.run('sudo systemctl enable ssh')
  check('native enable prints Created symlink', o.includes('Created symlink /etc/systemd/system/multi-user.target.wants/ssh.service → /usr/lib/systemd/system/ssh.service.'), o)
  o = await r.run('sudo systemctl enable ssh')
  check('native re-enable is silent', o === '', o)
  // testparm: real role name + GnuTLS warning
  o = await r.run('testparm -s')
  check('testparm role ROLE_STANDALONE', o.includes('Server role: ROLE_STANDALONE'), o)
  check('testparm weak crypto line', o.includes('Weak crypto is allowed by GnuTLS'), o)
  // ip route add: missing destination
  o = await r.run('sudo ip route add')
  check('ip route add bare', o.includes('Error: either "to" is duplicate, or "Nexthop" is a garbage.'), o)
  o = await r.run('sudo ip route add 10.9.0.0/24')
  check('ip route add no dev', o.includes('Error: Nexthop device is not up.'), o)
  // ssh host authenticity: resolved IP, warning, SHA256 fingerprint
  o = await r.run('ssh administrator@localhost', 'no')
  check('ssh shows resolved host ip', o.includes("host 'localhost (127.0.0.1)'"), o)
  check('ssh fingerprint format', /SHA256:[A-Za-z0-9+/]{43}\./.test(o), o)
  check('ssh refused', o.includes('Host key verification failed.'), o)
  o = await r.run('ssh administrator@localhost', 'yes', 'zaq1@WSX')
  check('ssh warns about added host key', o.includes("Warning: Permanently added 'localhost' (ED25519)"), o)
  check('ssh welcome', o.includes('Welcome to Ubuntu 24.04.1 LTS'), o)
  // MOTD (printed by the ssh login): ESM + updates section
  check('MOTD has ESM block', o.includes('Expanded Security Maintenance for Applications is not enabled.'), o)
  check('MOTD has updates line', o.includes('0 updates can be applied immediately.'), o)
  check('MOTD has pro hint', o.includes('See https://ubuntu.com/esm or run: sudo pro status'), o)
  check('ssh opens a login shell of the target user', (await r.run('whoami; pwd')) === 'administrator\n/home/administrator\n')
  o = await r.run('exit')
  check('exit from ssh: logout + Connection closed', o === 'logout\nConnection to localhost closed.\n', JSON.stringify(o))
}

console.log(failures ? `\n${failures} FAILED` : '\nALL PASSED')
if (failures) throw new Error(`${failures} checks failed`)
