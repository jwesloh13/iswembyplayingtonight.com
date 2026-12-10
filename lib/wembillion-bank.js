const crypto=require('node:crypto');
const sets=[
  [
    "Name a franchise that won an NBA championship before 2000.",
    "Lakers|Celtics|Bulls",
    "Spurs|Pistons|Rockets|Knicks|76ers/Sixers/Syracuse Nationals",
    "Warriors|Bucks|Trail Blazers/Blazers|Baltimore Bullets (1948)/1948 Baltimore Bullets",
    "SuperSonics/Sonics|Hawks|Kings/Rochester Royals/Royals",
    "Washington Bullets/Bullets/Washington Wizards/Wizards"
  ],
  [
    "Name an NBA player who won the 1992 Olympic men's basketball gold medal.",
    "Michael Jordan/MJ|Magic Johnson|Larry Bird",
    "Charles Barkley|Scottie Pippen|David Robinson|Patrick Ewing|John Stockton",
    "Karl Malone|Clyde Drexler",
    "Chris Mullin",
    "Christian Laettner"
  ],
  [
    "Name an NBA player who won Rookie of the Year from 2000 through 2009 (award year).",
    "LeBron James/LeBron|Kevin Durant/KD|Chris Paul/CP3",
    "Derrick Rose|Pau Gasol|Amare Stoudemire",
    "Brandon Roy|Emeka Okafor|Steve Francis|Elton Brand",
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
    "Name a player picked in the first round of the 2003 NBA draft.",
    "LeBron James/LeBron|Dwyane Wade|Carmelo Anthony",
    "Chris Bosh|Darko Milicic|David West|Chris Kaman|Kirk Hinrich",
    "TJ Ford|Mike Sweetney|Jarvis Hayes|Mickael Pietrus|Nick Collison|Marcus Banks|Luke Ridnour|Reece Gaines|Troy Bell|Zoran Planinic",
    "Aleksandar Pavlovic/Sasha Pavlovic|Dahntay Jones|Boris Diaw|Travis Outlaw|Brian Cook|Carlos Delfino|Ndudi Ebi|Kendrick Perkins|Leandro Barbosa|Josh Howard",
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
    "Thunder|Timberwolves/Wolves|Pacers|Cavaliers/Cavs",
    "Pelicans",
    "Magic"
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
    "Name a player who appeared in a regular-season game for the 1995–96 Chicago Bulls.",
    "Michael Jordan/MJ|Scottie Pippen|Dennis Rodman",
    "Toni Kukoc|Steve Kerr|Ron Harper",
    "Luc Longley|Bill Wennington|Jud Buechler|Randy Brown",
    "Dickey Simpkins|Jack Haley|Jason Caffey",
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
    "Steve Smith|Pete Maravich|Cliff Hagan|Lou Hudson|Spud Webb",
    "Kevin Willis"
  ],
  [
    "Name a player who appeared in a regular-season game for the Boston Celtics before 2025.",
    "Larry Bird|Bill Russell|Jayson Tatum",
    "Paul Pierce|Kevin Garnett|John Havlicek",
    "Bob Cousy|Robert Parish|Kevin McHale",
    "Jo Jo White|Sam Jones|Dennis Johnson|Rajon Rondo|Tom Heinsohn",
    "Dave Cowens"
  ],
  [
    "Name a player who appeared in a regular-season game for the Chicago Bulls before 2025.",
    "Michael Jordan/MJ|Scottie Pippen|Derrick Rose",
    "Dennis Rodman|Jimmy Butler|Joakim Noah",
    "Horace Grant|Luol Deng|Toni Kukoc",
    "Bob Love|Artis Gilmore|Ben Gordon|Kirk Hinrich|BJ Armstrong",
    "Jerry Sloan"
  ],
  [
    "Name a player who appeared in a regular-season game for the Dallas Mavericks before 2025.",
    "Dirk Nowitzki|Luka Doncic",
    "Jason Kidd|Jason Terry|Steve Nash",
    "Michael Finley|Shawn Marion|Tyson Chandler",
    "Rolando Blackman|Derek Harper|Jamal Mashburn|Jim Jackson|Jalen Brunson",
    "Mark Aguirre"
  ],
  [
    "Name a player who appeared in a regular-season game for the Denver Nuggets before 2025.",
    "Nikola Jokic|Carmelo Anthony",
    "Jamal Murray|Alex English|Dikembe Mutombo",
    "Fat Lever|Dan Issel|Chauncey Billups",
    "Kiki Vandeweghe|Mahmoud Abdul Rauf|Antonio McDyess|Marcus Camby|Nene",
    "David Thompson"
  ],
  [
    "Name a player who appeared in a regular-season game for the Detroit Pistons before 2025.",
    "Isiah Thomas|Dennis Rodman|Chauncey Billups",
    "Ben Wallace|Joe Dumars|Richard Hamilton",
    "Rasheed Wallace|Grant Hill|Tayshaun Prince",
    "Vinnie Johnson|Dave Bing|Bob Lanier|Adrian Dantley|Jerry Stackhouse",
    "Bill Laimbeer"
  ],
  [
    "Name a player who appeared in a regular-season game for the Houston Rockets before 2025.",
    "Hakeem Olajuwon|James Harden|Yao Ming",
    "Tracy McGrady|Clyde Drexler|Chris Paul",
    "Rudy Tomjanovich|Calvin Murphy|Steve Francis",
    "Otis Thorpe|Robert Horry|Kenny Smith|Vernon Maxwell|Ralph Sampson",
    "Moses Malone"
  ],
  [
    "Name a player who appeared in a regular-season game for the Indiana Pacers before 2025.",
    "Reggie Miller|Paul George|Tyrese Haliburton",
    "Jermaine O Neal|Rik Smits|Danny Granger",
    "Ron Artest/Metta World Peace|Jalen Rose|David West",
    "Dale Davis|Mark Jackson|Antonio Davis|Detlef Schrempf|Roy Hibbert",
    "Chuck Person"
  ],
  [
    "Name a player who appeared in a regular-season game for the Los Angeles Lakers before 2025.",
    "Kobe Bryant/Kobe|Magic Johnson|LeBron James/LeBron",
    "Shaquille O Neal/Shaq|Kareem Abdul Jabbar|Jerry West",
    "Elgin Baylor|James Worthy|Pau Gasol",
    "Michael Cooper|Derek Fisher|Lamar Odom|Robert Horry|AC Green",
    "Gail Goodrich"
  ],
  [
    "Name a player who appeared in a regular-season game for the Miami Heat before 2025.",
    "Dwyane Wade|LeBron James/LeBron|Jimmy Butler",
    "Chris Bosh|Alonzo Mourning|Shaquille O Neal/Shaq",
    "Tim Hardaway|Udonis Haslem|Bam Adebayo",
    "Glen Rice|Eddie Jones|Goran Dragic|Mario Chalmers|Shane Battier",
    "Rony Seikaly"
  ],
  [
    "Name a player who appeared in a regular-season game for the Milwaukee Bucks before 2025.",
    "Giannis Antetokounmpo|Kareem Abdul Jabbar",
    "Ray Allen|Oscar Robertson|Khris Middleton",
    "Sidney Moncrief|Michael Redd|Jrue Holiday",
    "Bob Dandridge|Glenn Robinson|Sam Cassell|Terry Cummings|Vin Baker",
    "Marques Johnson"
  ],
  [
    "Name a player who appeared in a regular-season game for the New York Knicks before 2025.",
    "Patrick Ewing|Carmelo Anthony|Jalen Brunson",
    "Walt Frazier|Willis Reed|Bernard King",
    "John Starks|Charles Oakley|Allan Houston",
    "Dave DeBusschere|Latrell Sprewell|Larry Johnson|Julius Randle|Anthony Mason",
    "Earl Monroe"
  ],
  [
    "Name a player who appeared in a regular-season game for the Orlando Magic before 2025.",
    "Shaquille O Neal/Shaq|Dwight Howard|Penny Hardaway",
    "Tracy McGrady|Paolo Banchero|Grant Hill",
    "Nick Anderson|Horace Grant|Rashard Lewis",
    "Hedo Turkoglu|Dennis Scott|Scott Skiles|Jameer Nelson",
    "Darrell Armstrong"
  ],
  [
    "Name a player who appeared in a regular-season game for the Phoenix Suns before 2025.",
    "Steve Nash|Charles Barkley|Devin Booker",
    "Kevin Johnson|Amare Stoudemire|Shawn Marion",
    "Walter Davis|Dan Majerle|Paul Westphal",
    "Tom Chambers|Jason Kidd|Raja Bell|Leandro Barbosa|Quentin Richardson",
    "Alvan Adams"
  ],
  [
    "Name a player who appeared in a regular-season game for the Portland Trail Blazers before 2025.",
    "Damian Lillard|Clyde Drexler|Bill Walton",
    "Brandon Roy|LaMarcus Aldridge|Terry Porter",
    "Rasheed Wallace|Arvydas Sabonis|CJ McCollum",
    "Jerome Kersey|Damon Stoudamire|Kevin Duckworth",
    "Cliff Robinson"
  ],
  [
    "Name a player who appeared in a regular-season game for the San Antonio Spurs before 2025.",
    "Tim Duncan|Victor Wembanyama/Wemby|David Robinson",
    "Manu Ginobili|Tony Parker|Kawhi Leonard",
    "Sean Elliott|Bruce Bowen|Patty Mills",
    "George Gervin|Avery Johnson|Robert Horry|Danny Green|Boris Diaw",
    "Alvin Robertson"
  ],
  [
    "Name a player who appeared in a regular-season game for the Utah Jazz before 2025.",
    "Karl Malone|John Stockton|Donovan Mitchell",
    "Rudy Gobert|Deron Williams|Adrian Dantley",
    "Jeff Hornacek|Andrei Kirilenko|Carlos Boozer",
    "Mark Eaton|Thurl Bailey|Bryon Russell|Mehmet Okur|Gordon Hayward",
    "Darrell Griffith"
  ],
  [
    "Name a player who appeared in a regular-season game for the Toronto Raptors before 2025.",
    "Vince Carter|Kyle Lowry|Kawhi Leonard",
    "DeMar DeRozan|Chris Bosh|Pascal Siakam",
    "Fred VanVleet|Jose Calderon|Damon Stoudamire",
    "Morris Peterson|Antonio Davis|Charles Oakley|Andrea Bargnani|Serge Ibaka",
    "Alvin Williams"
  ],
  [
    "Name a player who appeared in a regular-season game for the Minnesota Timberwolves before 2025.",
    "Kevin Garnett|Anthony Edwards|Karl Anthony Towns/KAT",
    "Kevin Love|Ricky Rubio|Sam Cassell",
    "Latrell Sprewell|Wally Szczerbiak|Al Jefferson",
    "Tom Gugliotta|Christian Laettner|Isaiah Rider|Stephon Marbury|Sam Mitchell",
    "Terrell Brandon"
  ],
  [
    "Name a player who appeared in a regular-season game for the Memphis Grizzlies before 2025.",
    "Ja Morant|Marc Gasol|Zach Randolph",
    "Mike Conley|Pau Gasol|Tony Allen",
    "Rudy Gay|Shane Battier|Jaren Jackson Jr",
    "Mike Miller|Bryant Reeves|Stromile Swift|Bonzi Wells",
    "Shareef Abdur Rahim"
  ],
  [
    "Name a player who appeared in a regular-season game for the Philadelphia 76ers before 2025.",
    "Allen Iverson/AI|Julius Erving/Dr J|Joel Embiid",
    "Charles Barkley|Moses Malone|Wilt Chamberlain",
    "Hal Greer|Maurice Cheeks|Andre Iguodala",
    "Bobby Jones|Andrew Toney|Hersey Hawkins|Darryl Dawkins|Jeff Hornacek",
    "Billy Cunningham"
  ],
  [
    "Name a player who appeared in a regular-season game for the Golden State Warriors before 2025.",
    "Stephen Curry/Steph Curry|Klay Thompson|Draymond Green",
    "Kevin Durant/KD|Rick Barry|Chris Mullin",
    "Tim Hardaway|Mitch Richmond|Andre Iguodala",
    "Nate Thurmond|Monta Ellis|Baron Davis|Jason Richardson|Stephen Jackson",
    "Sleepy Floyd"
  ],
  [
    "Name a player who appeared in a regular-season game for the Sacramento Kings before 2025.",
    "Chris Webber|De Aaron Fox/De’Aaron Fox|Peja Stojakovic",
    "Mike Bibby|Vlade Divac|Mitch Richmond",
    "Doug Christie|Brad Miller|Kevin Martin",
    "Reggie Theus|Bobby Jackson|Jason Williams|Vernon Maxwell|Corliss Williamson",
    "Wayman Tisdale"
  ],
  [
    "Name a player who appeared in a regular-season game for the Washington Wizards before 2025.",
    "Bradley Beal|John Wall|Gilbert Arenas",
    "Antawn Jamison|Caron Butler|Michael Jordan/MJ",
    "Juwan Howard|Rod Strickland|Jerry Stackhouse",
    "Marcin Gortat|Gheorghe Muresan|Manute Bol|Jeff Malone|Jahidi White",
    "Chris Webber"
  ],
  [
    "Name a player who appeared in a regular-season game for the Cleveland Cavaliers before 2025.",
    "LeBron James/LeBron|Kyrie Irving|Kevin Love",
    "Mark Price|Brad Daugherty|Donovan Mitchell",
    "Zydrunas Ilgauskas|Larry Nance|Anderson Varejao",
    "World B Free|Terrell Brandon|Ron Harper|Larry Hughes|Daniel Gibson",
    "Austin Carr"
  ],
  [
    "Name a player who appeared in a regular-season game for the Brooklyn Nets before 2025.",
    "Kevin Durant/KD|Kyrie Irving|James Harden",
    "Brook Lopez|Joe Johnson|Deron Williams",
    "Spencer Dinwiddie|Caris LeVert|D Angelo Russell",
    "Thaddeus Young|Kris Humphries|Gerald Wallace|Andray Blatche|Mason Plumlee",
    "Joe Harris"
  ],
  [
    "Name a player who appeared in a regular-season game for the Los Angeles Clippers before 2025.",
    "Chris Paul|Blake Griffin|Kawhi Leonard",
    "Paul George|DeAndre Jordan|Elton Brand",
    "Corey Maggette|Lamar Odom|Sam Cassell",
    "Danny Manning|Loy Vaught|Quentin Richardson|Eric Gordon|Chris Kaman",
    "Eric Piatkowski"
  ],
  [
    "Name a player who appeared in a regular-season game for the Oklahoma City Thunder before 2025.",
    "Kevin Durant/KD|Russell Westbrook|Shai Gilgeous Alexander/SGA",
    "James Harden|Serge Ibaka|Steven Adams",
    "Nick Collison|Andre Roberson|Reggie Jackson",
    "Thabo Sefolosha|Jeff Green|Kevin Martin|Caron Butler",
    "Nenad Krstic"
  ],
  [
    "Name a player on the 2012 USA men's Olympic basketball roster.",
    "LeBron James/LeBron|Kobe Bryant/Kobe|Kevin Durant/KD",
    "Carmelo Anthony|Chris Paul/CP3|Russell Westbrook|James Harden",
    "Kevin Love|Anthony Davis/AD|Andre Iguodala",
    "Tyson Chandler",
    "Deron Williams"
  ],
  [
    "Name a player on the 1996 USA men's Olympic basketball roster.",
    "Shaquille O Neal/Shaq|Scottie Pippen|Charles Barkley",
    "Hakeem Olajuwon|David Robinson|Karl Malone|John Stockton",
    "Grant Hill|Penny Hardaway|Reggie Miller",
    "Gary Payton",
    "Mitch Richmond"
  ],
  [
    "Name an NBA team that qualified for the 2023 playoffs.",
    "Lakers|Warriors|Celtics|Heat",
    "Nuggets|76ers/Sixers|Bucks|Suns|Knicks|Clippers",
    "Kings|Grizzlies|Cavaliers/Cavs|Timberwolves/Wolves",
    "Nets",
    "Hawks"
  ],
  [
    "Name an NBA team that qualified for the 2022 playoffs.",
    "Warriors|Celtics|Bucks|Heat",
    "Mavericks/Mavs|Suns|76ers/Sixers|Nets|Nuggets|Jazz",
    "Grizzlies|Timberwolves/Wolves|Raptors|Bulls",
    "Hawks",
    "Pelicans"
  ],
  [
    "Name an NBA team that qualified for the 2021 playoffs.",
    "Lakers|Nets|Bucks|Suns",
    "Clippers|76ers/Sixers|Jazz|Nuggets|Celtics|Heat",
    "Knicks|Hawks|Mavericks/Mavs|Trail Blazers/Blazers",
    "Grizzlies",
    "Wizards"
  ],
  [
    "Name an NBA team that qualified for the 2020 playoffs.",
    "Lakers|Heat|Celtics|Clippers",
    "Bucks|Raptors|Nuggets|Rockets|76ers/Sixers|Mavericks/Mavs",
    "Thunder|Jazz|Trail Blazers/Blazers|Nets",
    "Magic",
    "Pacers"
  ],
  [
    "Name an NBA team that qualified for the 2019 playoffs.",
    "Warriors|Raptors|Bucks|76ers/Sixers",
    "Celtics|Rockets|Nuggets|Trail Blazers/Blazers|Thunder|Spurs",
    "Clippers|Jazz|Nets|Magic",
    "Pacers",
    "Pistons"
  ],
  [
    "Name an NBA team in the Eastern Conference in 2024–25.",
    "Celtics|Knicks|Heat|Bucks",
    "76ers/Sixers|Cavaliers/Cavs|Bulls|Pacers|Magic",
    "Nets|Hawks|Raptors|Pistons|Hornets",
    "",
    "Wizards"
  ],
  [
    "Name a player picked in the first round of the 2023 NBA draft.",
    "Victor Wembanyama/Wemby|Brandon Miller|Scoot Henderson",
    "Amen Thompson|Ausar Thompson|Anthony Black|Bilal Coulibaly|Jarace Walker",
    "Taylor Hendricks|Cason Wallace|Jett Howard|Dereck Lively II|Gradey Dick|Jordan Hawkins|Kobe Bufkin|Keyonte George|Jalen Hood Schifino|Jaime Jaquez Jr|Brandin Podziemski|Cam Whitmore",
    "Noah Clowney|Dariq Whitehead|Kris Murray|Olivier Maxence Prosper|Ben Sheppard|Nick Smith Jr|Brice Sensabaugh|Julian Strawther|Marcus Sasser",
    "Kobe Brown"
  ],
  [
    "Name a player on the 2024 USA men's Olympic basketball gold medal roster.",
    "LeBron James/LeBron|Stephen Curry/Steph Curry|Kevin Durant/KD",
    "Anthony Edwards|Jayson Tatum|Joel Embiid|Anthony Davis/AD",
    "Devin Booker|Bam Adebayo|Jrue Holiday",
    "Derrick White",
    "Tyrese Haliburton"
  ],
  [
    "Name a player selected first overall in the NBA draft between 1985 and 2000 inclusive.",
    "Patrick Ewing|Shaquille O Neal/Shaq|Allen Iverson/AI|Tim Duncan",
    "David Robinson|Chris Webber|Elton Brand|Glenn Robinson|Kenyon Martin",
    "Larry Johnson|Derrick Coleman|Joe Smith|Danny Manning|Brad Daugherty",
    "Michael Olowokandi",
    "Pervis Ellison"
  ],
  [
    "Name a player who won NBA regular-season MVP from 1980 through 2000 (award year).",
    "Michael Jordan/MJ|Magic Johnson|Larry Bird",
    "Shaquille O Neal/Shaq|Hakeem Olajuwon|David Robinson|Charles Barkley",
    "Kareem Abdul Jabbar/Kareem|Karl Malone|Julius Erving/Dr J",
    "",
    "Moses Malone"
  ],
  [
    "Name a player who won NBA regular-season MVP from 2001 through 2024 (award year).",
    "LeBron James/LeBron|Stephen Curry/Steph Curry|Nikola Jokic/Joker|Kobe Bryant/Kobe",
    "Kevin Durant/KD|Giannis Antetokounmpo/Giannis|James Harden|Russell Westbrook|Tim Duncan",
    "Steve Nash|Dirk Nowitzki|Derrick Rose|Allen Iverson/AI|Kevin Garnett",
    "",
    "Joel Embiid"
  ],
  [
    "Name a player selected first overall in the NBA draft from 2001 through 2020.",
    "LeBron James/LeBron|Anthony Davis/AD|Dwight Howard|Kyrie Irving",
    "Derrick Rose|Blake Griffin|John Wall|Zion Williamson|Anthony Edwards|Ben Simmons|Karl Anthony Towns/KAT",
    "Yao Ming|Andrew Bogut|Andrew Wiggins|Greg Oden|Deandre Ayton|Markelle Fultz|Andrea Bargnani|Kwame Brown",
    "",
    "Anthony Bennett"
  ]
];
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function distance(a,b){let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(c[j-1]+1,p[j]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c;}return p[b.length];}
const teamAliases=[
'Lakers/Los Angeles Lakers/LA Lakers/LAL/Minneapolis Lakers','Celtics/Boston Celtics/BOS','Bulls/Chicago Bulls/CHI','Spurs/San Antonio Spurs/SAS','Pistons/Detroit Pistons/DET/Fort Wayne Pistons','Rockets/Houston Rockets/HOU/San Diego Rockets','76ers/Sixers/Philadelphia 76ers/Philadelphia Sixers/PHI','Knicks/New York Knicks/NY Knicks/NYK','Warriors/Golden State Warriors/GSW','Bucks/Milwaukee Bucks/MIL','Trail Blazers/Blazers/Portland Trail Blazers/POR','SuperSonics/Sonics/Seattle SuperSonics/Seattle Sonics','Hawks/Atlanta Hawks/ATL','Kings/Sacramento Kings/SAC','Washington Bullets/Bullets','Mavericks/Mavs/Dallas Mavericks/DAL','Suns/Phoenix Suns/PHX','Nuggets/Denver Nuggets/DEN','Thunder/Oklahoma City Thunder/OKC','Clippers/LA Clippers/Los Angeles Clippers/LAC','Timberwolves/Wolves/Minnesota Timberwolves/MIN','Grizzlies/Memphis Grizzlies/MEM','Pelicans/New Orleans Pelicans/NOP','Jazz/Utah Jazz/UTA','Heat/Miami Heat/MIA','Magic/Orlando Magic/ORL','Pacers/Indiana Pacers/IND','Cavaliers/Cavs/Cleveland Cavaliers/CLE','Nets/Brooklyn Nets/BKN','Raptors/Toronto Raptors/TOR','Hornets/Charlotte Hornets/CHA','Wizards/Washington Wizards/WAS'
].map(s=>s.split('/'));
const playerAliases=['Michael Jordan/MJ','LeBron James/LeBron','Stephen Curry/Steph Curry/Steph','Shaquille O Neal/Shaq','Kobe Bryant/Kobe','Victor Wembanyama/Wemby/Wembanyama','Kevin Durant/KD','Chris Paul/CP3','Allen Iverson/AI','Nikola Jokic/Joker','Giannis Antetokounmpo/Giannis','Magic Johnson/Magic','Penny Hardaway/Anfernee Hardaway','Ron Artest/Metta World Peace','Shai Gilgeous Alexander/SGA','Karl Anthony Towns/KAT','Dwyane Wade/D Wade','Kareem Abdul Jabbar/Kareem','Hakeem Olajuwon/Hakeem','Dirk Nowitzki/Dirk','Tracy McGrady/T Mac/TMac','Julius Erving/Dr J','Andre Iguodala/Iggy'].map(s=>s.split('/'));
function entries(id){const q=sets[id];if(!q)return [];const out=[];const teamQuestion=/^Name (an? )?(NBA )?(team|franchise)/i.test(q[0]);for(const i of [5,1,2,3,4])for(const raw of q[i].split('|')){if(!raw)continue;const parts=raw.split('/'),name=parts[0];const names=new Set(parts.map(norm));for(const group of (teamQuestion?teamAliases:playerAliases))if(group.some(v=>names.has(norm(v))))for(const v of group)names.add(norm(v));if(!teamQuestion){const words=name.replace(/ (Jr|II|III|IV)\.?$/i,'').split(/ +/);if(words.length>1)names.add(norm(words.at(-1)));}out.push({name,names:[...names],points:[0,10,30,60,85,100][i]});}return out.filter((v,i)=>out.findIndex(x=>norm(x.name)===norm(v.name))===i);}
function score(id,answer){const a=norm(answer),q=sets[id],jackpot=q?.[5].split('/')[0],all=entries(id),miss={points:0,tier:'Incorrect',jackpot};if(!a||!q)return miss;const exact=all.filter(e=>e.names.includes(a));const full=exact.filter(e=>norm(e.name)===a);const hit=full.length===1?full[0]:exact.length===1?exact[0]:null;if(hit)return {points:hit.points,tier:({10:'Plankton',30:'Schooler',60:'Rare',85:'Deep Cut',100:'One in a Wembillion!'})[hit.points],jackpot};if(exact.length>1)return {...miss,suggestions:exact.map(e=>e.name)};if(a.length>=4){const ranked=all.map(e=>({name:e.name,d:Math.min(...e.names.filter(n=>n.length>=4).map(n=>distance(a,n)))})).filter(e=>e.d<=(a.length>=9?2:1)).sort((x,y)=>x.d-y.d);if(ranked.length)return {...miss,suggestions:ranked.filter(e=>e.d===ranked[0].d).slice(0,4).map(e=>e.name)};}return miss;}
function questions(day,mode){const ids=sets.map((_,i)=>i).filter(i=>entries(i).length>=12&&!/appeared in a regular-season game for the/i.test(sets[i][0]));if(mode==='daily'){const start=Date.UTC(2026,11,10),n=Math.max(0,Math.floor((Date.parse(day+'T00:00:00Z')-start)/86400000));const original=[0,1,2,3,4,5,6];const first=original.filter(i=>ids.includes(i));const pool=ids.filter(i=>!original.includes(i));const fill=7-first.length;if(n===0)return first.concat(pool.slice(0,fill));return pool.slice(fill+(n-1)*7,fill+n*7);}const seed=crypto.randomBytes(ids.length);for(let i=ids.length-1;i>0;i--){const j=seed[i]%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}const picked=[],families=new Set();for(const id of ids){const q=sets[id][0];const family=/Olympic/i.test(q)?'olympics':/draft/i.test(q)?'draft':/playoffs/i.test(q)?'playoffs':/Conference/i.test(q)?'conference':/championship|NBA title|NBA Finals/i.test(q)?'championship':/MVP/i.test(q)?'mvp':q;if(families.has(family))continue;families.add(family);picked.push(id);if(picked.length===7)break;}return picked;}
module.exports={sets,score,questions,entries};
