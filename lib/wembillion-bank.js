const crypto=require('node:crypto');
const sets=[
  [
    "Name a franchise that won an NBA championship before 2000.",
    "Lakers|Celtics|Bulls",
    "Spurs|Pistons|Rockets|76ers/Sixers|Knicks",
    "Warriors|Bucks|Trail Blazers/Blazers",
    "SuperSonics/Sonics|Hawks|Kings",
    "Washington Bullets"
  ],
  [
    "Name an NBA player who won the 1992 Olympic men's basketball gold medal.",
    "Michael Jordan/MJ|Magic Johnson|Larry Bird",
    "Charles Barkley|Scottie Pippen|David Robinson|Patrick Ewing",
    "Karl Malone|John Stockton|Clyde Drexler",
    "Chris Mullin",
    "Christian Laettner"
  ],
  [
    "Name an NBA player who won Rookie of the Year from 2000 through 2009 (award year).",
    "LeBron James/LeBron|Kevin Durant/KD|Chris Paul/CP3",
    "Derrick Rose|Pau Gasol|Amare Stoudemire",
    "Brandon Roy|Emeka Okafor|Elton Brand|Steve Francis",
    "",
    "Mike Miller"
  ],
  [
    "Name a team in the NBA's Western Conference in 2024–25.",
    "Lakers|Warriors|Spurs",
    "Mavericks/Mavs|Suns|Nuggets|Thunder|Rockets|Clippers",
    "Kings|Timberwolves/Wolves|Grizzlies|Pelicans|Trail Blazers/Blazers",
    "",
    "Jazz"
  ],
  [
    "Name an NBA player who won Finals MVP during the 2010s (2010–2019).",
    "LeBron James/LeBron|Kevin Durant/KD|Kawhi Leonard",
    "Kobe Bryant/Kobe|Dirk Nowitzki",
    "",
    "",
    "Andre Iguodala/Iggy"
  ],
  [
    "Name a player selected in the first round of the 2003 NBA draft.",
    "LeBron James/LeBron|Dwyane Wade|Carmelo Anthony",
    "Chris Bosh|Darko Milicic|David West",
    "Kirk Hinrich|T J Ford|Nick Collison|Boris Diaw|Josh Howard|Kendrick Perkins",
    "Luke Ridnour|Carlos Delfino|Travis Outlaw",
    "Zarko Cabarkapa"
  ],
  [
    "Name a franchise that won an NBA title from 2000 through 2009.",
    "Lakers|Spurs",
    "Celtics|Heat",
    "",
    "",
    "Pistons"
  ],
  [
    "Name a player on the 2014 Spurs NBA Finals roster.",
    "Tim Duncan|Manu Ginobili|Tony Parker|Kawhi Leonard",
    "Danny Green|Boris Diaw|Patty Mills|Tiago Splitter",
    "Matt Bonner|Marco Belinelli|Cory Joseph|Aron Baynes",
    "Jeff Ayres",
    "Austin Daye"
  ],
  [
    "Name a player who won NBA MVP in the 1990s (1990–1999).",
    "Michael Jordan/MJ",
    "Charles Barkley|Hakeem Olajuwon|David Robinson",
    "Magic Johnson",
    "",
    "Karl Malone"
  ],
  [
    "Name an NBA team that played in the 2024 playoffs.",
    "Lakers|Celtics|Mavericks/Mavs|Nuggets",
    "Knicks|76ers/Sixers|Heat|Bucks|Suns|Clippers",
    "Thunder|Timberwolves/Wolves|Pacers|Cavaliers/Cavs|Magic",
    "Pelicans",
    "Orlando Magic/Magic"
  ],
  [
    "Name a player who won NBA Defensive Player of the Year between 2010 and 2019.",
    "Kawhi Leonard|Dwight Howard|Rudy Gobert",
    "Draymond Green|Marc Gasol",
    "Joakim Noah",
    "",
    "Tyson Chandler"
  ],
  [
    "Name a player selected first overall in the NBA draft from 2010 through 2019.",
    "Anthony Davis/AD|Kyrie Irving|Zion Williamson",
    "John Wall|Ben Simmons|Karl Anthony Towns/KAT",
    "Andrew Wiggins|Deandre Ayton|Markelle Fultz",
    "",
    "Anthony Bennett"
  ],
  [
    "Name a franchise in the NBA's Central Division in 2024–25.",
    "Bulls|Bucks",
    "Cavaliers/Cavs|Pistons",
    "",
    "",
    "Pacers"
  ],
  [
    "Name a player on the 2008 USA Olympic men's basketball gold medal team.",
    "Kobe Bryant/Kobe|LeBron James/LeBron|Dwyane Wade",
    "Carmelo Anthony|Chris Paul/CP3|Dwight Howard|Jason Kidd",
    "Chris Bosh|Deron Williams|Carlos Boozer",
    "Tayshaun Prince",
    "Michael Redd"
  ],
  [
    "Name a team in the NBA Atlantic Division in 2024–25.",
    "Celtics|Knicks",
    "76ers/Sixers|Nets",
    "",
    "",
    "Raptors"
  ],
  [
    "Name a player who won NBA MVP from 2000 through 2009.",
    "Kobe Bryant/Kobe|LeBron James/LeBron|Shaquille O Neal/Shaq",
    "Tim Duncan|Steve Nash|Kevin Garnett",
    "Dirk Nowitzki",
    "",
    "Allen Iverson/AI"
  ],
  [
    "Name a franchise that reached the NBA Finals in 2020–2024.",
    "Lakers|Celtics|Warriors",
    "Heat|Nuggets|Mavericks/Mavs",
    "Bucks",
    "",
    "Suns"
  ],
  [
    "Name a player drafted first overall from 2000 through 2009.",
    "LeBron James/LeBron|Dwight Howard|Derrick Rose",
    "Yao Ming|Blake Griffin|Greg Oden",
    "Andrew Bogut|Andrea Bargnani|Kwame Brown",
    "",
    "Kenyon Martin"
  ],
  [
    "Name a player on the 1995–96 Chicago Bulls championship roster.",
    "Michael Jordan/MJ|Scottie Pippen|Dennis Rodman",
    "Toni Kukoc|Steve Kerr|Ron Harper",
    "Luc Longley|Bill Wennington|Jud Buechler",
    "Randy Brown|Dickey Simpkins",
    "James Edwards"
  ],
  [
    "Name a franchise that played in the NBA Finals in the 1990s.",
    "Bulls|Lakers|Rockets",
    "Knicks|Jazz|Suns|Spurs",
    "Magic|Trail Blazers/Blazers|Pistons",
    "",
    "SuperSonics/Sonics"
  ],
  [
    "Name a player who won the NBA slam dunk contest in the 2010s.",
    "Zach LaVine|Blake Griffin",
    "Donovan Mitchell|John Wall|Terrence Ross",
    "Hamidou Diallo|Glenn Robinson III",
    "",
    "Jeremy Evans"
  ],
  [
    "Name a player who won NBA Sixth Man of the Year in the 2010s.",
    "James Harden|Lou Williams",
    "Jamal Crawford|Eric Gordon",
    "Lamar Odom",
    "",
    "J R Smith"
  ],
  [
    "Name an NBA team in the Southeast Division in 2024–25.",
    "Heat|Magic",
    "Hawks|Hornets",
    "",
    "",
    "Wizards"
  ],
  [
    "Name a team in the Northwest Division in 2024–25.",
    "Nuggets|Thunder",
    "Timberwolves/Wolves|Jazz",
    "",
    "",
    "Trail Blazers/Blazers"
  ],
  [
    "Name a team in the Southwest Division in 2024–25.",
    "Spurs|Mavericks/Mavs",
    "Rockets|Grizzlies",
    "",
    "",
    "Pelicans"
  ],
  [
    "Name a team in the Pacific Division in 2024–25.",
    "Lakers|Warriors",
    "Clippers|Suns",
    "",
    "",
    "Kings"
  ],
  [
    "Name an NBA team that won a championship in the 2010s.",
    "Warriors|Heat|Lakers",
    "Spurs|Cavaliers/Cavs",
    "Mavericks/Mavs",
    "",
    "Raptors"
  ],
  [
    "Name a player who won NBA Rookie of the Year from 2010 through 2019 (award year).",
    "Luka Doncic|Kyrie Irving|Blake Griffin",
    "Damian Lillard|Ben Simmons|Karl Anthony Towns/KAT",
    "Andrew Wiggins|Michael Carter Williams|Malcolm Brogdon",
    "",
    "Tyreke Evans"
  ],
  [
    "Name a player who appeared in a regular-season game for the Atlanta Hawks before 2025.",
    "Dominique Wilkins|Trae Young",
    "Al Horford|Joe Johnson|Dikembe Mutombo",
    "Josh Smith|Mookie Blaylock",
    "Steve Smith",
    "Kevin Willis"
  ],
  [
    "Name a player who appeared in a regular-season game for the Boston Celtics before 2025.",
    "Larry Bird|Bill Russell|Jayson Tatum",
    "Paul Pierce|Kevin Garnett|John Havlicek",
    "Bob Cousy|Robert Parish|Kevin McHale",
    "Jo Jo White",
    "Dave Cowens"
  ],
  [
    "Name a player who appeared in a regular-season game for the Chicago Bulls before 2025.",
    "Michael Jordan/MJ|Scottie Pippen|Derrick Rose",
    "Dennis Rodman|Jimmy Butler|Joakim Noah",
    "Horace Grant|Luol Deng|Toni Kukoc",
    "Bob Love",
    "Jerry Sloan"
  ],
  [
    "Name a player who appeared in a regular-season game for the Dallas Mavericks before 2025.",
    "Dirk Nowitzki|Luka Doncic",
    "Jason Kidd|Jason Terry|Steve Nash",
    "Michael Finley|Shawn Marion|Tyson Chandler",
    "Rolando Blackman",
    "Mark Aguirre"
  ],
  [
    "Name a player who appeared in a regular-season game for the Denver Nuggets before 2025.",
    "Nikola Jokic|Carmelo Anthony",
    "Jamal Murray|Alex English|Dikembe Mutombo",
    "Fat Lever|Dan Issel|Chauncey Billups",
    "Kiki Vandeweghe",
    "David Thompson"
  ],
  [
    "Name a player who appeared in a regular-season game for the Detroit Pistons before 2025.",
    "Isiah Thomas|Dennis Rodman|Chauncey Billups",
    "Ben Wallace|Joe Dumars|Richard Hamilton",
    "Rasheed Wallace|Grant Hill|Tayshaun Prince",
    "Vinnie Johnson",
    "Bill Laimbeer"
  ],
  [
    "Name a player who appeared in a regular-season game for the Houston Rockets before 2025.",
    "Hakeem Olajuwon|James Harden|Yao Ming",
    "Tracy McGrady|Clyde Drexler|Chris Paul",
    "Rudy Tomjanovich|Calvin Murphy|Steve Francis",
    "Otis Thorpe",
    "Moses Malone"
  ],
  [
    "Name a player who appeared in a regular-season game for the Indiana Pacers before 2025.",
    "Reggie Miller|Paul George|Tyrese Haliburton",
    "Jermaine O Neal|Rik Smits|Danny Granger",
    "Ron Artest/Metta World Peace|Jalen Rose|David West",
    "Dale Davis",
    "Chuck Person"
  ],
  [
    "Name a player who appeared in a regular-season game for the Los Angeles Lakers before 2025.",
    "Kobe Bryant/Kobe|Magic Johnson|LeBron James/LeBron",
    "Shaquille O Neal/Shaq|Kareem Abdul Jabbar|Jerry West",
    "Elgin Baylor|James Worthy|Pau Gasol",
    "Michael Cooper",
    "Gail Goodrich"
  ],
  [
    "Name a player who appeared in a regular-season game for the Miami Heat before 2025.",
    "Dwyane Wade|LeBron James/LeBron|Jimmy Butler",
    "Chris Bosh|Alonzo Mourning|Shaquille O Neal/Shaq",
    "Tim Hardaway|Udonis Haslem|Bam Adebayo",
    "Glen Rice",
    "Rony Seikaly"
  ],
  [
    "Name a player who appeared in a regular-season game for the Milwaukee Bucks before 2025.",
    "Giannis Antetokounmpo|Kareem Abdul Jabbar",
    "Ray Allen|Oscar Robertson|Khris Middleton",
    "Sidney Moncrief|Michael Redd|Jrue Holiday",
    "Bob Dandridge",
    "Marques Johnson"
  ],
  [
    "Name a player who appeared in a regular-season game for the New York Knicks before 2025.",
    "Patrick Ewing|Carmelo Anthony|Jalen Brunson",
    "Walt Frazier|Willis Reed|Bernard King",
    "John Starks|Charles Oakley|Allan Houston",
    "Dave DeBusschere",
    "Earl Monroe"
  ],
  [
    "Name a player who appeared in a regular-season game for the Orlando Magic before 2025.",
    "Shaquille O Neal/Shaq|Dwight Howard|Penny Hardaway",
    "Tracy McGrady|Paolo Banchero|Grant Hill",
    "Nick Anderson|Horace Grant|Rashard Lewis",
    "Hedo Turkoglu",
    "Darrell Armstrong"
  ],
  [
    "Name a player who appeared in a regular-season game for the Phoenix Suns before 2025.",
    "Steve Nash|Charles Barkley|Devin Booker",
    "Kevin Johnson|Amare Stoudemire|Shawn Marion",
    "Walter Davis|Dan Majerle|Paul Westphal",
    "Tom Chambers",
    "Alvan Adams"
  ],
  [
    "Name a player who appeared in a regular-season game for the Portland Trail Blazers before 2025.",
    "Damian Lillard|Clyde Drexler|Bill Walton",
    "Brandon Roy|LaMarcus Aldridge|Terry Porter",
    "Rasheed Wallace|Arvydas Sabonis|CJ McCollum",
    "Jerome Kersey",
    "Cliff Robinson"
  ],
  [
    "Name a player who appeared in a regular-season game for the San Antonio Spurs before 2025.",
    "Tim Duncan|Victor Wembanyama/Wemby|David Robinson",
    "Manu Ginobili|Tony Parker|Kawhi Leonard",
    "Sean Elliott|Bruce Bowen|Patty Mills",
    "George Gervin",
    "Alvin Robertson"
  ],
  [
    "Name a player who appeared in a regular-season game for the Utah Jazz before 2025.",
    "Karl Malone|John Stockton|Donovan Mitchell",
    "Rudy Gobert|Deron Williams|Adrian Dantley",
    "Jeff Hornacek|Andrei Kirilenko|Carlos Boozer",
    "Mark Eaton",
    "Darrell Griffith"
  ],
  [
    "Name a player who appeared in a regular-season game for the Toronto Raptors before 2025.",
    "Vince Carter|Kyle Lowry|Kawhi Leonard",
    "DeMar DeRozan|Chris Bosh|Pascal Siakam",
    "Fred VanVleet|Jose Calderon|Damon Stoudamire",
    "Morris Peterson",
    "Alvin Williams"
  ],
  [
    "Name a player who appeared in a regular-season game for the Minnesota Timberwolves before 2025.",
    "Kevin Garnett|Anthony Edwards|Karl Anthony Towns/KAT",
    "Kevin Love|Ricky Rubio|Sam Cassell",
    "Latrell Sprewell|Wally Szczerbiak|Al Jefferson",
    "Tom Gugliotta",
    "Terrell Brandon"
  ],
  [
    "Name a player who appeared in a regular-season game for the Memphis Grizzlies before 2025.",
    "Ja Morant|Marc Gasol|Zach Randolph",
    "Mike Conley|Pau Gasol|Tony Allen",
    "Rudy Gay|Shane Battier|Jaren Jackson Jr",
    "Mike Miller",
    "Shareef Abdur Rahim"
  ],
  [
    "Name a player who appeared in a regular-season game for the Philadelphia 76ers before 2025.",
    "Allen Iverson/AI|Julius Erving/Dr J|Joel Embiid",
    "Charles Barkley|Moses Malone|Wilt Chamberlain",
    "Hal Greer|Maurice Cheeks|Andre Iguodala",
    "Bobby Jones",
    "Billy Cunningham"
  ],
  [
    "Name a player who appeared in a regular-season game for the Golden State Warriors before 2025.",
    "Stephen Curry/Steph Curry|Klay Thompson|Draymond Green",
    "Kevin Durant/KD|Rick Barry|Chris Mullin",
    "Tim Hardaway|Mitch Richmond|Andre Iguodala",
    "Nate Thurmond",
    "Sleepy Floyd"
  ],
  [
    "Name a player who appeared in a regular-season game for the Sacramento Kings before 2025.",
    "Chris Webber|De Aaron Fox/De’Aaron Fox|Peja Stojakovic",
    "Mike Bibby|Vlade Divac|Mitch Richmond",
    "Doug Christie|Brad Miller|Kevin Martin",
    "Reggie Theus",
    "Wayman Tisdale"
  ],
  [
    "Name a player who appeared in a regular-season game for the Washington Wizards before 2025.",
    "Bradley Beal|John Wall|Gilbert Arenas",
    "Antawn Jamison|Caron Butler|Michael Jordan/MJ",
    "Juwan Howard|Rod Strickland|Jerry Stackhouse",
    "Marcin Gortat",
    "Chris Webber"
  ],
  [
    "Name a player who appeared in a regular-season game for the Cleveland Cavaliers before 2025.",
    "LeBron James/LeBron|Kyrie Irving|Kevin Love",
    "Mark Price|Brad Daugherty|Donovan Mitchell",
    "Zydrunas Ilgauskas|Larry Nance|Anderson Varejao",
    "World B Free",
    "Austin Carr"
  ],
  [
    "Name a player who appeared in a regular-season game for the Brooklyn Nets before 2025.",
    "Kevin Durant/KD|Kyrie Irving|James Harden",
    "Brook Lopez|Joe Johnson|Deron Williams",
    "Spencer Dinwiddie|Caris LeVert|D Angelo Russell",
    "Thaddeus Young",
    "Joe Harris"
  ],
  [
    "Name a player who appeared in a regular-season game for the Los Angeles Clippers before 2025.",
    "Chris Paul|Blake Griffin|Kawhi Leonard",
    "Paul George|DeAndre Jordan|Elton Brand",
    "Corey Maggette|Lamar Odom|Sam Cassell",
    "Danny Manning",
    "Eric Piatkowski"
  ],
  [
    "Name a player who appeared in a regular-season game for the Oklahoma City Thunder before 2025.",
    "Kevin Durant/KD|Russell Westbrook|Shai Gilgeous Alexander/SGA",
    "James Harden|Serge Ibaka|Steven Adams",
    "Nick Collison|Andre Roberson|Reggie Jackson",
    "Thabo Sefolosha",
    "Nenad Krstic"
  ]
];
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function distance(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(c[j-1]+1,p[j]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c;}return p[b.length];}
function score(id,answer){const q=sets[id],a=norm(answer);if(!q||!a)return {points:0,tier:'Incorrect'};const match=raw=>raw.split('/').some(alias=>{const b=norm(alias);return b&&(a===b||(b.length>=8&&Math.abs(a.length-b.length)<=1&&distance(a,b)<=1));});const jackpot=q[5].split('/')[0];if(match(q[5]))return {points:100,tier:'One in a Wembillion!',jackpot};const tiers=[[10,'Plankton'],[30,'Schooler'],[60,'Rare'],[85,'Deep Cut']];for(let i=0;i<4;i++)if(q[i+1].split('|').some(match))return {points:tiers[i][0],tier:tiers[i][1],jackpot};return {points:0,tier:'Incorrect',jackpot};}
function questions(day,mode){const ids=sets.map((_,i)=>i);if(mode==='daily'){const start=Date.UTC(2026,11,10),n=Math.max(0,Math.floor((Date.parse(day+'T00:00:00Z')-start)/86400000));return ids.slice(n*7,n*7+7);}const seed=crypto.randomBytes(ids.length);for(let i=ids.length-1;i>0;i--){const j=seed[i]%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}return ids.slice(0,7);}
module.exports={sets,score,questions};
