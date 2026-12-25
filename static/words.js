// All the jokes and the glossary. Edit freely, nothing here affects the rules.
const LINES={
 robotNear:['Hello. Are you a dependency?','You weren’t in the lockfile.','I’m told to trust everything in this folder.','Do you have a README?','You seem spiky for a chart library.'],
 robotEgg:['A gift? For me?','New instructions. Nice. I love instructions.','I’ll run this every single morning.'],
 spot:['Hm. That’s a long package.','Is that a worm or a monorepo?','You there. Semver, please.','npm audit doesn’t mention teeth.'],
 boxed:['Boxes. Normal. Carry on.','Ah, node_modules. Say no more.','Just 400 packages. Fine.'],
 off:['I’ve been slapped. By what?','Filing a ticket about the cat.','Going offline. Emotionally too.'],
 got:['Mine now.','I only made a copy. It’s fine.','Who keeps this in plain text?','Oh, this one has admin.','They named it FINAL_key_2.'],
 wal:['I robbed a vacuum cleaner. Mum will be proud.'],
 flat:['Ow.','I am a flat file now.','Is this the zero trust thing?'],
 idle:['Are we in a stand-up?','I bill by the hour, you know.','Take your time. npm does.'],
 long:['I’ve got scope creep.','I’m basically a monolith.'],
 sand:['Hello? Any secrets?','It’s very clean in here.','I was told there’d be keys.','I paid $500 for this.']};
const AFTER={
 out:['npm said “found 0 vulnerabilities”, so we shipped it.','Weird, our AWS bill has a comma in it now.','I did see it get slower, but it’s JavaScript.','Who published 14 versions of our button library?'],
 caught:['Something with teeth was in my home folder. Anyway, lunch?','The scanner finally did something. Forward this to whoever approved the budget.','I thought that was the new linter.'],
 late:['Install finished. No idea why it took so long. Moving on.','Fastest npm install this month, honestly.'],
 known:['PMG blocked something. I didn’t have to do anything. Best meeting of the day.'],
 fresh:['It gave me the older version. I didn’t notice, because it works.'],
 boxed:['The script ran, asked for my keys, and was told no. Same as my ex.']};
AFTER.boxed=['The script asked for my keys and got told no 12 times. Respect for the effort.'];
const RANKS=[[-1e9,'Unpaid intern of crime'],[1,'Script kiddie, part time'],[900,'Junior worm'],[1900,'Senior worm, hybrid'],[2900,'VP of Crawling'],[3900,'Worm in chief']];
const HATS=['No hat','Party hat','Traffic cone','Top hat','Crown'];
// [term, group, what it means, where it is in the game or a plain example]
const TERMS=[
 ['Supply chain attack','Basics','Attacking you through something you install or depend on, instead of attacking you directly.','The whole game. You never touch the laptop’s front door.'],
 ['Dependency','Basics','Code somebody else wrote that your project needs in order to run.','The crate on the conveyor.'],
 ['Transitive dependency','Basics','A dependency of your dependency. You never picked it, but it still runs on your machine.','Add one chart library, get 40 crates.'],
 ['Install script','Basics','Code a package can run by itself while it is being installed, like npm’s preinstall and postinstall.','The moment the lid flies off the crate.'],
 ['Semver range','Basics','A version written loosely, like ^3.0.6. It means “this or a newer compatible one”, so a new release can arrive without you choosing it.','How a bad version gets in without anyone typing its number.'],
 ['Lockfile','Basics','A file that records the exact version and checksum of every package, so everyone installs the same thing.','“You weren’t in the lockfile.”'],
 ['Registry','Basics','The public store packages are downloaded from, like npm or PyPI. Nearly anyone can publish.','Whatever is at the other end of the conveyor.'],
 ['SBOM','Basics','Software bill of materials. A list of everything inside your software, like ingredients on a packet.','What you check first when the news says a package is bad.'],
 ['Typosquatting','Attacks','Publishing a bad package under a name that’s one slip away from a popular one, and waiting for typos.','Your $50 way in.'],
 ['Slopsquatting','Attacks','Registering a package name that AI tools tend to make up, so the next person who trusts the suggestion installs yours.','Typosquatting, but the robot makes the typo.'],
 ['Dependency confusion','Attacks','Publishing a public package with the same name as a company’s private one, so the build picks up the wrong one.','Two crates, same label, wrong conveyor.'],
 ['Account takeover','Attacks','Stealing a maintainer’s login or token and publishing bad versions of a package people already trust.','Your $250 way in.'],
 ['Sleeper package','Attacks','A package that behaves for weeks, so it looks old and harmless, then turns bad later.','Your $500 way in.'],
 ['Worm','Attacks','Malware that spreads by itself. In npm, it steals a publish token and uses it to infect more packages.','You. Hello.'],
 ['Exfiltration','Attacks','Getting stolen data out to somewhere the attacker controls, often made to look like normal traffic.','The glowing port on the right.'],
 ['Persistence','Attacks','Leaving something behind so the malware runs again after it’s been removed or the machine restarts.','The hook by the robot, and your spare life.'],
 ['Publish token','Attacks','A secret that lets its holder release new versions of a package. Very useful to steal.','The gold coin in ~/.npmrc.'],
 ['Blast radius','Attacks','How much one compromise can reach: which keys, machines and customers.','Everything in the four back rooms.'],
 ['Threat intelligence','Defences','A shared, constantly updated list of things known to be bad, checked before you install.','The gate that cages your typosquat.'],
 ['Dependency cooldown','Defences','Refusing versions that were published too recently, so others have time to spot a bad one.','The glass dome. Two days by default in PMG.'],
 ['Sandbox','Defences','Running code in a sealed space where it can’t read your files or reach the network freely.','The box on the last level.'],
 ['Canary token','Defences','A fake secret nobody should ever use. If someone does, you get an alert.','The key that spins the wrong way.'],
 ['Least privilege','Defences','Giving each person, script or token only the access it needs and nothing else.','Fewer rooms worth robbing.'],
 ['Provenance','Defences','Signed proof of where and how a package was built. It helps, but a hijacked build can still sign bad code.','A label on the crate that says who packed it.'],
 ['SCA','Defences','Software composition analysis. Tools that scan your dependencies for known vulnerabilities, licences and risk.','Reading the labels on all the crates.'],
 ['CVE','Defences','A public ID for a known vulnerability, which is an honest mistake in code. Malware is on purpose, and often never gets a CVE.','Why “0 vulnerabilities” can still mean worm.'],
 ['PMG','Defences','Package Manager Guard, SafeDep’s free open source tool. It wraps npm, pip and others to check packages before they install.','The gate, the dome and the box.']];
const MEET={out:{typo:'Typosquatting',token:'Account takeover',sleeper:'Sleeper package'},caught:'Blast radius',late:'Exfiltration',known:'Threat intelligence',fresh:'Dependency cooldown',boxed:'Sandbox'};
