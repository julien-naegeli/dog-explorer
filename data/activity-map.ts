/**
 * Activity Normalization Map
 * 
 * Maps 564 unique activity variations to ~78 canonical activities.
 * Only true duplicates (case/phrasing differences) are merged.
 * Semantically distinct activities are kept separate.
 */

// ============================================================================
// Canonical Activity Definitions
// ============================================================================

export const CANONICAL_ACTIVITIES = [
  // Sports / Competition
  "agility",
  "obedience",
  "rally",
  "flyball",
  "conformation",
  "freestyle",
  "treibball",
  "schutzhund",
  "french-ring-sport",
  "terrier-trials",
  "dalmatian-road-trials",
  
  // Fetch / Ball / Frisbee
  "fetch",
  "frisbee",
  "retrieving",
  "ball-games",
  
  // Tug / Roughhousing
  "tug",
  "roughhousing",
  
  // Walking / Running / Hiking
  "walking",
  "jogging",
  "running",
  "hiking",
  "backpacking",
  "camping",
  
  // Water Activities
  "swimming",
  "dock-diving",
  "water-retrieving",
  "water-sports",
  "kayaking",
  "maritime-work",
  
  // Herding / Livestock
  "herding",
  "livestock-guarding",
  
  // Scent Work / Tracking
  "nosework",
  "tracking",
  "scent-detection",
  "blood-trailing",
  
  // Hunting / Field Work
  "hunting",
  "bird-hunting",
  "pointing",
  "field-trials",
  "treeing",
  "ratting",
  "truffle-hunting",
  
  // Earth/Barn Activities
  "barn-hunt",
  "earthdog",
  
  // Coursing / Racing
  "lure-coursing",
  "fastcat",
  "racing",
  
  // Tricks / Training
  "tricks",
  "training",
  
  // Pulling / Draft Work
  "sled-pulling",
  "weight-pulling",
  "carting",
  
  // Biking / Skiing Sports
  "bikejoring",
  "skijoring",
  "canicross",
  "biking",
  
  // Protection / Guard Work
  "guard-duty",
  "patrolling",
  "protection-work",
  
  // Service / Professional Work
  "search-and-rescue",
  "therapy-work",
  "police-work",
  "military-work",
  "farm-work",
  
  // Cuddling / Relaxing
  "cuddling",
  "lounging",
  
  // Family / Social
  "family-time",
  "family-activities",
  "family-outings",
  "companionship",
  
  // Dog Park / Socializing
  "dog-park",
  "socializing",
  
  // General Play
  "playing",
  "indoor-play",
  "outdoor-play",
  "yard-play",
  
  // Chasing
  "chasing",
  "chasing-wildlife",
  "chasing-toys",
  
  // Mental Stimulation / Puzzles
  "puzzle-toys",
  "mental-stimulation",
  "hide-and-seek",
  
  // Interactive Games
  "interactive-games",
  "interactive-toys",
  
  // Chewing / Digging / Other
  "chewing",
  "digging",
  "climbing",
  "jumping",
  "exploring",
  
  // Other Specific Activities
  "obstacle-courses",
  "parkour",
  "skateboarding",
  "beach-trips",
  "snow-play",
  "playing-with-children",
  "playing-with-toys",
  "being-center-of-attention",
  
  // Generic Categories
  "canine-sports",
  "performance-trials",
] as const;

export type CanonicalActivity = typeof CANONICAL_ACTIVITIES[number];

// ============================================================================
// Activity Normalization Map
// Maps variations → canonical activity
// ============================================================================

export const ACTIVITY_NORMALIZATION: Record<string, CanonicalActivity> = {
  // -------------------------------------------------------------------------
  // Sports / Competition
  // -------------------------------------------------------------------------
  
  // agility
  "Agility": "agility",
  "agility": "agility",
  "Agility training": "agility",
  "Agility Training": "agility",
  "Dog Agility": "agility",
  "Dog agility": "agility",
  "Agility courses": "agility",
  "Agility Courses": "agility",
  "Agility trials": "agility",
  "Agility Trials": "agility",
  "Agility competitions": "agility",
  "Agility exercises": "agility",
  "Agility sports": "agility",
  "Agility activities": "agility",
  "Light agility": "agility",
  "Engaging in agility exercises": "agility",
  "Engaging in agility training": "agility",
  "Participating in agility courses": "agility",
  
  // obedience
  "Obedience": "obedience",
  "Obedience training": "obedience",
  "Obedience Training": "obedience",
  "Obedience trials": "obedience",
  "obedience trials": "obedience",
  "Obedience Trials": "obedience",
  "Obedience classes": "obedience",
  "Obedience Classes": "obedience",
  "Obedience competitions": "obedience",
  "Obedience Competitions": "obedience",
  "Obedience exercises": "obedience",
  "Obedience practice": "obedience",
  "Obedience Practice": "obedience",
  "Obedience tasks": "obedience",
  "Obedience Tasks": "obedience",
  "Advanced obedience": "obedience",
  "Advanced Obedience": "obedience",
  "Advanced obedience training": "obedience",
  "Competitive obedience": "obedience",
  "Competitive Obedience": "obedience",
  "Discipline training": "obedience",
  
  // rally
  "Rally": "rally",
  "Rally sport": "rally",
  "Rally sports": "rally",
  "Rally Sports": "rally",
  "Rally competitions": "rally",
  "Rally Events": "rally",
  
  // flyball
  "Flyball": "flyball",
  
  // conformation
  "Conformation": "conformation",
  
  // freestyle
  "Freestyle": "freestyle",
  "Freestyle dance": "freestyle",
  "Freestyle canine dance": "freestyle",
  "Freestyle Canine Dance": "freestyle",
  "Canine freestyle dance": "freestyle",
  "Canine Freestyle Dance": "freestyle",
  "Heelwork to music": "freestyle",
  
  // treibball
  "Treibball": "treibball",
  
  // schutzhund
  "Schutzhund": "schutzhund",
  
  // french-ring-sport
  "French Ring Sport": "french-ring-sport",
  
  // terrier-trials
  "Terrier Trials": "terrier-trials",
  
  // dalmatian-road-trials
  "Dalmatian Road Trials": "dalmatian-road-trials",
  
  // -------------------------------------------------------------------------
  // Fetch / Ball / Frisbee
  // -------------------------------------------------------------------------
  
  // fetch
  "Fetch": "fetch",
  "Fetching": "fetch",
  "Playing fetch": "fetch",
  "Playing Fetch": "fetch",
  "Games of fetch": "fetch",
  "Catch": "fetch",
  "Playing catch": "fetch",
  "Playing Catch": "fetch",
  
  // frisbee
  "Frisbee": "frisbee",
  "frisbee": "frisbee",
  "Playing frisbee": "frisbee",
  "Catching a Frisbee": "frisbee",
  "Chasing Frisbees": "frisbee",
  "Competitive Frisbee": "frisbee",
  "Disc Dog Competitions": "frisbee",
  
  // retrieving
  "Retrieving": "retrieving",
  "Retrieving balls": "retrieving",
  "Retrieving games": "retrieving",
  
  // ball-games
  "Ball games": "ball-games",
  "Ball Games": "ball-games",
  "Ball chasing": "ball-games",
  "Chasing balls": "ball-games",
  "Chasing a ball": "ball-games",
  "Playing ball": "ball-games",
  "Playing ball games": "ball-games",
  "Playing Ball Games": "ball-games",
  "Playing with oversized balls": "ball-games",
  
  // -------------------------------------------------------------------------
  // Tug / Roughhousing
  // -------------------------------------------------------------------------
  
  // tug
  "Tug": "tug",
  "Tug games": "tug",
  "Tug-of-war": "tug",
  "Tug-of-War": "tug",
  "Tugging": "tug",
  "Playing tug-of-war": "tug",
  "Pulling": "tug",
  "Pulling activities": "tug",
  
  // roughhousing
  "Roughhousing": "roughhousing",
  "Cavorting": "roughhousing",
  "Clowning": "roughhousing",
  
  // -------------------------------------------------------------------------
  // Walking / Running / Hiking
  // -------------------------------------------------------------------------
  
  // walking
  "Walking": "walking",
  "walking": "walking",
  "Walks": "walking",
  "Going for walks": "walking",
  "Daily walks": "walking",
  "Daily Walks": "walking",
  "Long walks": "walking",
  "long walks": "walking",
  "Long Walks": "walking",
  "Long daily walks": "walking",
  "Leisurely walks": "walking",
  "Leisurely Walks": "walking",
  "Moderate walks": "walking",
  "Moderate Walks": "walking",
  "Short walks": "walking",
  "Short Walks": "walking",
  "Brisk walks": "walking",
  "Brisk Walks": "walking",
  "Long Brisk Walks": "walking",
  "Vigorous walks": "walking",
  "Vigorous daily walks": "walking",
  "Short brisk walks": "walking",
  "Family walks": "walking",
  "Walks in the park": "walking",
  "Long walks in winter": "walking",
  "Trotting": "walking",
  
  // jogging
  "Jogging": "jogging",
  "Jogs": "jogging",
  "Short Jogs": "jogging",
  "Walks and Jogs": "jogging",
  "Walks and light jogs": "jogging",
  
  // running
  "Running": "running",
  "running": "running",
  "Runs": "running",
  "Short runs": "running",
  "Sprinting": "running",
  "Trail Running": "running",
  "Running off-leash": "running",
  "Running in open spaces": "running",
  "Running in snow": "running",
  "Running in cold weather": "running",
  
  // hiking
  "Hiking": "hiking",
  "hiking": "hiking",
  "Hikes": "hiking",
  "Long hikes": "hiking",
  "Long Hikes": "hiking",
  "Hiking (on leash)": "hiking",
  "Hiking in cold weather": "hiking",
  "Hiking in cool weather": "hiking",
  "Walks and hiking": "hiking",
  "Walking and hiking in cool weather": "hiking",
  
  // backpacking
  "Backpacking": "backpacking",
  
  // camping
  "Camping": "camping",
  
  // -------------------------------------------------------------------------
  // Water Activities
  // -------------------------------------------------------------------------
  
  // swimming
  "Swimming": "swimming",
  "swimming": "swimming",
  "Splashing in water": "swimming",
  "Playing in water": "swimming",
  
  // dock-diving
  "Dock diving": "dock-diving",
  "Dock Diving": "dock-diving",
  "Dock jumping": "dock-diving",
  "Dock Jumping": "dock-diving",
  "Dock-diving": "dock-diving",
  
  // water-retrieving
  "Water retrieving": "water-retrieving",
  "Water Trials": "water-retrieving",
  
  // water-sports
  "Water sports": "water-sports",
  "Water Sports": "water-sports",
  "Water activities": "water-sports",
  
  // kayaking
  "Kayaking": "kayaking",
  
  // maritime-work
  "Maritime work": "maritime-work",
  
  // -------------------------------------------------------------------------
  // Herding / Livestock
  // -------------------------------------------------------------------------
  
  // herding
  "Herding": "herding",
  "Herding activities": "herding",
  "Herding exercises": "herding",
  "Herding games": "herding",
  "Herding Games": "herding",
  "Herding trials": "herding",
  "Herding Trials": "herding",
  "Stock Work": "herding",
  
  // livestock-guarding
  "Livestock guarding": "livestock-guarding",
  "Guarding livestock": "livestock-guarding",
  "Guarding herds": "livestock-guarding",
  
  // -------------------------------------------------------------------------
  // Scent Work / Tracking
  // -------------------------------------------------------------------------
  
  // nosework
  "Nosework": "nosework",
  "Nose work": "nosework",
  "Nose Work": "nosework",
  "Nose-work": "nosework",
  "Scent work": "nosework",
  "Scent Work": "nosework",
  "Scentwork": "nosework",
  "Scent games": "nosework",
  "Scent Games": "nosework",
  "Scent-based games": "nosework",
  "Scent work games": "nosework",
  "Scenting": "nosework",
  "Scenting competitions": "nosework",
  "Investigating Scents": "nosework",
  "Exploring scents": "nosework",
  "Chasing scents": "nosework",
  
  // tracking
  "Tracking": "tracking",
  "Scent tracking": "tracking",
  "Scent Tracking": "tracking",
  "Scent tracking games": "tracking",
  "Tracking exercises": "tracking",
  "Tracking Games": "tracking",
  "Tracking scents": "tracking",
  "Tracking Trials": "tracking",
  "Tracking and scent work": "tracking",
  "Trailing exercises": "tracking",
  
  // scent-detection
  "Scent detection": "scent-detection",
  "Scent Detection": "scent-detection",
  
  // blood-trailing
  "Blood Trailing": "blood-trailing",
  
  // -------------------------------------------------------------------------
  // Hunting / Field Work
  // -------------------------------------------------------------------------
  
  // hunting
  "Hunting": "hunting",
  "Hunting games": "hunting",
  "Hunting small game": "hunting",
  "Hunting trials": "hunting",
  
  // bird-hunting
  "Bird-hunting": "bird-hunting",
  
  // pointing
  "Pointing": "pointing",
  
  // field-trials
  "Field trials": "field-trials",
  "Field Trials": "field-trials",
  "Field Events": "field-trials",
  "Field sports": "field-trials",
  "Field competition": "field-trials",
  
  // treeing
  "Treeing": "treeing",
  "Treeing game": "treeing",
  
  // ratting
  "Ratting": "ratting",
  "Pest Control": "ratting",
  "Pest Hunting": "ratting",
  "Pest hunting games": "ratting",
  "Vermin Hunting": "ratting",
  
  // truffle-hunting
  "Truffle Hunting": "truffle-hunting",
  
  // -------------------------------------------------------------------------
  // Earth/Barn Activities
  // -------------------------------------------------------------------------
  
  // barn-hunt
  "Barn hunt": "barn-hunt",
  "Barn Hunt": "barn-hunt",
  "Barn Hunting": "barn-hunt",
  "Barn hunts": "barn-hunt",
  "Barn Hunts": "barn-hunt",
  
  // earthdog
  "Earthdog": "earthdog",
  "Earthdog activities": "earthdog",
  "Earthdog trials": "earthdog",
  "Earthdog Trials": "earthdog",
  "Earth dog activities": "earthdog",
  "Earth Dog activities": "earthdog",
  "Earth Dog Activities": "earthdog",
  "Earth dog competitions": "earthdog",
  "Earth dog games": "earthdog",
  "Earth dog tests": "earthdog",
  "Earth dog trials": "earthdog",
  "Earth Dog Trials": "earthdog",
  
  // -------------------------------------------------------------------------
  // Coursing / Racing
  // -------------------------------------------------------------------------
  
  // lure-coursing
  "Lure coursing": "lure-coursing",
  "Lure Coursing": "lure-coursing",
  "Coursing": "lure-coursing",
  "Coursing Ability Tests": "lure-coursing",
  "Coursing ability trials": "lure-coursing",
  "Sighthound Sports": "lure-coursing",
  
  // fastcat
  "Fast CAT": "fastcat",
  "FastCAT": "fastcat",
  
  // racing
  "Racing": "racing",
  "Dog Racing": "racing",
  
  // -------------------------------------------------------------------------
  // Tricks / Training
  // -------------------------------------------------------------------------
  
  // tricks
  "Tricks": "tricks",
  "Trick training": "tricks",
  "Trick Training": "tricks",
  "Tricks training": "tricks",
  "Learning tricks": "tricks",
  "Learning Tricks": "tricks",
  "Learning new tricks": "tricks",
  "Performing tricks": "tricks",
  "Training and learning tricks": "tricks",
  
  // training
  "Training": "training",
  "Training sessions": "training",
  "Training Sessions": "training",
  "Training exercises": "training",
  "Training Activities": "training",
  "Task-oriented training": "training",
  
  // -------------------------------------------------------------------------
  // Pulling / Draft Work
  // -------------------------------------------------------------------------
  
  // sled-pulling
  "Sled pulling": "sled-pulling",
  "Sled Pulling": "sled-pulling",
  "Sled pulling activities": "sled-pulling",
  "Sled-pulling": "sled-pulling",
  "Sledding": "sled-pulling",
  "Sledding (Mushing)": "sled-pulling",
  "Sledding Activities": "sled-pulling",
  "Dog sledding": "sled-pulling",
  "Dog Sledding": "sled-pulling",
  "Mushing": "sled-pulling",
  
  // weight-pulling
  "Weight pulling": "weight-pulling",
  "Weight Pulling": "weight-pulling",
  "Weight Pull": "weight-pulling",
  "Weight Pulls": "weight-pulling",
  "Weight-pulling": "weight-pulling",
  "Pulling sports": "weight-pulling",
  
  // carting
  "Carting": "carting",
  "Carting/Drafting": "carting",
  "Cart pulling": "carting",
  "Cart Pulling": "carting",
  "Cart-pulling": "carting",
  "Draft work": "carting",
  "Draft Work": "carting",
  "Draft work (cart pulling)": "carting",
  "Draft Work (Carting)": "carting",
  "Drafting": "carting",
  "Drafting (cart pulling)": "carting",
  "Drafting (Cart Pulling)": "carting",
  "Drafting and carting": "carting",
  "Pulling carts or sleds": "carting",
  "Pulling carts or wagons": "carting",
  
  // -------------------------------------------------------------------------
  // Biking / Skiing Sports
  // -------------------------------------------------------------------------
  
  // bikejoring
  "Bikejoring": "bikejoring",
  "Running with a bicycle": "bikejoring",
  "Following along on biking trails": "bikejoring",
  
  // skijoring
  "Skijoring": "skijoring",
  
  // canicross
  "Canicross": "canicross",
  "Canicrossing": "canicross",
  
  // biking
  "Biking": "biking",
  "Bicycling": "biking",
  "Bike rides": "biking",
  "Cycling": "biking",
  "Biking alongside owner": "biking",
  "Cycling companion": "biking",
  
  // -------------------------------------------------------------------------
  // Protection / Guard Work
  // -------------------------------------------------------------------------
  
  // guard-duty
  "Guard duty": "guard-duty",
  "Guard Duty": "guard-duty",
  "Guard duties": "guard-duty",
  "Guard work": "guard-duty",
  "Guard Work": "guard-duty",
  "Guardian duties": "guard-duty",
  "Guardian work": "guard-duty",
  "Guarding": "guard-duty",
  "Guarding the home": "guard-duty",
  "Watchdog duties": "guard-duty",
  "Watchdog Duties": "guard-duty",
  "Serving as a watchdog": "guard-duty",
  
  // patrolling
  "Patrolling": "patrolling",
  "Patrolling property": "patrolling",
  "Patrolling territory": "patrolling",
  "Patrolling Territory": "patrolling",
  "Patrolling the yard": "patrolling",
  "Patrolling their property": "patrolling",
  "Patrolling their territory": "patrolling",
  "Patrolling their yard": "patrolling",
  
  // protection-work
  "Protection work": "protection-work",
  "Protection sports": "protection-work",
  "Protection Sports": "protection-work",
  "Protection Work (e.g., Schutzhund)": "protection-work",
  
  // -------------------------------------------------------------------------
  // Service / Professional Work
  // -------------------------------------------------------------------------
  
  // search-and-rescue
  "Search and rescue": "search-and-rescue",
  "Search and Rescue": "search-and-rescue",
  "Search-and-Rescue": "search-and-rescue",
  "Search and rescue exercises": "search-and-rescue",
  "Search and Rescue exercises": "search-and-rescue",
  "Search and rescue work": "search-and-rescue",
  "Search and Rescue Work": "search-and-rescue",
  
  // therapy-work
  "Therapy work": "therapy-work",
  "Therapy Work": "therapy-work",
  
  // police-work
  "Police work": "police-work",
  "Police Work": "police-work",
  
  // military-work
  "Military Work": "military-work",
  
  // farm-work
  "Farm work": "farm-work",
  "Working": "farm-work",
  "Working tasks": "farm-work",
  
  // -------------------------------------------------------------------------
  // Cuddling / Relaxing
  // -------------------------------------------------------------------------
  
  // cuddling
  "Cuddling": "cuddling",
  "Cuddling on a lap": "cuddling",
  "Cuddling on laps": "cuddling",
  "Cuddling on the couch": "cuddling",
  "Cuddling on the lap": "cuddling",
  "Cuddling on the sofa": "cuddling",
  "Cuddling with family": "cuddling",
  "Cuddling with owner": "cuddling",
  "Cuddling with owners": "cuddling",
  "Cuddling with their owner": "cuddling",
  "Snuggling": "cuddling",
  "Snuggling with family": "cuddling",
  
  // lounging
  "Lounging": "lounging",
  "Lounging with family": "lounging",
  "Lounging with Family": "lounging",
  "Relaxing with family": "lounging",
  "Napping": "lounging",
  
  // -------------------------------------------------------------------------
  // Family / Social
  // -------------------------------------------------------------------------
  
  // family-time
  "Family time": "family-time",
  "Family Time": "family-time",
  "Being with family": "family-time",
  "Spending time with family": "family-time",
  "Spending Time with Family": "family-time",
  "Spending time with owner": "family-time",
  "Interacting with family": "family-time",
  "Interacting with family members": "family-time",
  "Family companionship": "family-time",
  
  // family-activities
  "Family activities": "family-activities",
  "Family Activities": "family-activities",
  "Family games": "family-activities",
  "Family Playtime": "family-activities",
  "Playtime with family": "family-activities",
  "Playtime with Family": "family-activities",
  "Play sessions with family": "family-activities",
  "Playing with family": "family-activities",
  "Playing games with family": "family-activities",
  "Playing outdoors with family": "family-activities",
  
  // family-outings
  "Family outings": "family-outings",
  "Family Outings": "family-outings",
  "Accompanying family on outings": "family-outings",
  "Accompanying their owner on outings": "family-outings",
  "Trips to the beach or dog park": "family-outings",
  
  // companionship
  "Companionship": "companionship",
  "Companionship activities": "companionship",
  "Following their owner": "companionship",
  
  // -------------------------------------------------------------------------
  // Dog Park / Socializing
  // -------------------------------------------------------------------------
  
  // dog-park
  "Dog park visits": "dog-park",
  "Dog Park Visits": "dog-park",
  "Visiting dog parks": "dog-park",
  "Visiting Dog Parks": "dog-park",
  "Visiting the dog park": "dog-park",
  "Visiting a dog park": "dog-park",
  "Visiting a dog park or beach": "dog-park",
  "Going to the dog park": "dog-park",
  "Trips to the dog park": "dog-park",
  "visits to the dog park": "dog-park",
  "Visits to the dog park": "dog-park",
  "Socialization at dog parks": "dog-park",
  "Socializing at a dog park": "dog-park",
  "Socializing at dog parks": "dog-park",
  "Socializing at Dog Parks": "dog-park",
  "Socializing at the dog park": "dog-park",
  "Playing at a dog park": "dog-park",
  "Playing at dog parks": "dog-park",
  "Playing at the dog park": "dog-park",
  "Playing in a dog park": "dog-park",
  "Running and playing in a dog park": "dog-park",
  
  // socializing
  "Socializing": "socializing",
  "Socializing with other dogs": "socializing",
  "Socializing with family": "socializing",
  "Socializing with people and dogs": "socializing",
  "Playing with other dogs": "socializing",
  "Playing with people and other dogs": "socializing",
  "Interacting with other dogs": "socializing",
  "Playtime with other dogs": "socializing",
  "Small dog play groups": "socializing",
  
  // -------------------------------------------------------------------------
  // General Play
  // -------------------------------------------------------------------------
  
  // playing
  "Playing": "playing",
  "Playtime": "playing",
  "Play sessions": "playing",
  "playing games": "playing",
  "Playing games": "playing",
  "Playing Games": "playing",
  "Games": "playing",
  "Energetic play": "playing",
  "Vigorous play": "playing",
  "Vigorous Play": "playing",
  "Moderate Play": "playing",
  "Low-key playtime": "playing",
  "Vigorous playtime": "playing",
  "Vigorous Playtime": "playing",
  "Intense Play": "playing",
  "Intense play sessions": "playing",
  "Off-leash play": "playing",
  "Free Play in a Yard": "playing",
  
  // indoor-play
  "Indoor play": "indoor-play",
  "Indoor Play": "indoor-play",
  "Indoor playtime": "indoor-play",
  "Indoor games": "indoor-play",
  "Indoor Games": "indoor-play",
  "Playing indoors": "indoor-play",
  "Playing Indoors": "indoor-play",
  
  // outdoor-play
  "Playing outdoors": "outdoor-play",
  "Playing outside": "outdoor-play",
  "Outdoor activities": "outdoor-play",
  "Vigorous outdoor activities": "outdoor-play",
  "Playing in a park": "outdoor-play",
  "Playing in the park": "outdoor-play",
  "Playing in the garden": "outdoor-play",
  "Playtime in a park": "outdoor-play",
  
  // yard-play
  "Playing in a yard": "yard-play",
  "Playing in the yard": "yard-play",
  "Playing in a fenced yard": "yard-play",
  "Playtime in a yard": "yard-play",
  "Playtime in the yard": "yard-play",
  "Playtime in yard": "yard-play",
  "Playtime in a fenced yard": "yard-play",
  "Playtime in a secure yard": "yard-play",
  "Playtime in a secure area": "yard-play",
  "Play sessions in a yard": "yard-play",
  "Play sessions in a securely fenced yard": "yard-play",
  "Roaming in a fenced yard": "yard-play",
  "Exploring a fenced yard": "yard-play",
  "Running in a yard": "yard-play",
  "Running in a fenced yard": "yard-play",
  "Running in a fenced area": "yard-play",
  "Running in a secure yard": "yard-play",
  "Running in a securely fenced area": "yard-play",
  "Running in enclosed areas": "yard-play",
  "Running in fenced yards": "yard-play",
  
  // -------------------------------------------------------------------------
  // Chasing
  // -------------------------------------------------------------------------
  
  // chasing
  "Chasing": "chasing",
  "Chasing games": "chasing",
  "Playing chase": "chasing",
  "Playing Chase": "chasing",
  
  // chasing-wildlife
  "Chasing wildlife": "chasing-wildlife",
  "Chasing wildlife in a fenced area": "chasing-wildlife",
  "Chasing small animals": "chasing-wildlife",
  "Chasing squirrels": "chasing-wildlife",
  "Chasing Squirrels": "chasing-wildlife",
  "Chasing squirrels or birds": "chasing-wildlife",
  "Chasing birds": "chasing-wildlife",
  "Chasing birds and squirrels": "chasing-wildlife",
  
  // chasing-toys
  "Chasing toys": "chasing-toys",
  
  // -------------------------------------------------------------------------
  // Mental Stimulation / Puzzles
  // -------------------------------------------------------------------------
  
  // puzzle-toys
  "Puzzle toys": "puzzle-toys",
  "Puzzle Toys": "puzzle-toys",
  "Puzzle games": "puzzle-toys",
  "Playing with puzzle toys": "puzzle-toys",
  "Solving puzzle toys": "puzzle-toys",
  "Interactive puzzle toys": "puzzle-toys",
  "Challenging puzzle toys": "puzzle-toys",
  "Challenging puzzle games": "puzzle-toys",
  "Playing with treat-dispensing toys": "puzzle-toys",
  
  // mental-stimulation
  "Mental challenges": "mental-stimulation",
  "Mental puzzles": "mental-stimulation",
  "Mental stimulation games": "mental-stimulation",
  "Mentally challenging tasks": "mental-stimulation",
  "Engaging in mental challenges": "mental-stimulation",
  "Playing mentally stimulating games": "mental-stimulation",
  "Task-oriented games": "mental-stimulation",
  "Problem-solving games": "mental-stimulation",
  
  // hide-and-seek
  "Hide and seek": "hide-and-seek",
  "Hide and Seek": "hide-and-seek",
  "Hide-and-seek": "hide-and-seek",
  "Playing hide and seek": "hide-and-seek",
  "Playing Hide-and-Seek": "hide-and-seek",
  "Seek and find": "hide-and-seek",
  "Seek and find games": "hide-and-seek",
  "Searching for hidden toys": "hide-and-seek",
  "Treasure Hunt": "hide-and-seek",
  
  // -------------------------------------------------------------------------
  // Interactive Games
  // -------------------------------------------------------------------------
  
  // interactive-games
  "Interactive games": "interactive-games",
  "Interactive Games": "interactive-games",
  "Interactive play": "interactive-games",
  "Interactive Play": "interactive-games",
  "Interactive play sessions": "interactive-games",
  "Engaging in interactive games": "interactive-games",
  "Playing interactive games": "interactive-games",
  "Playing challenging games": "interactive-games",
  
  // interactive-toys
  "Interactive toys": "interactive-toys",
  "Playing with interactive toys": "interactive-toys",
  
  // -------------------------------------------------------------------------
  // Chewing / Digging / Other
  // -------------------------------------------------------------------------
  
  // chewing
  "Chewing": "chewing",
  "Chewing on toys": "chewing",
  "Chewing on durable toys": "chewing",
  "Playing with chew toys": "chewing",
  "Playing with durable toys": "chewing",
  "Shredding paper": "chewing",
  
  // digging
  "Digging": "digging",
  "Burrowing": "digging",
  
  // climbing
  "Climbing": "climbing",
  "Watching from high perches": "climbing",
  
  // jumping
  "Jumping": "jumping",
  
  // exploring
  "Exploring": "exploring",
  "Exploration": "exploring",
  "Exploring outdoors": "exploring",
  "Exploring territory": "exploring",
  
  // -------------------------------------------------------------------------
  // Other Specific Activities
  // -------------------------------------------------------------------------
  
  // obstacle-courses
  "Obstacle courses": "obstacle-courses",
  "Agility and obstacle courses": "obstacle-courses",
  
  // parkour
  "Parkour": "parkour",
  
  // skateboarding
  "Skateboarding": "skateboarding",
  
  // beach-trips
  "Beach trips": "beach-trips",
  "Beach outings": "beach-trips",
  
  // snow-play
  "Playing in snow": "snow-play",
  "Playing in the snow": "snow-play",
  "Running in snow": "snow-play",
  "Cold Weather Activities": "snow-play",
  "Mountain Activities": "snow-play",
  
  // playing-with-children
  "Playing with children": "playing-with-children",
  
  // playing-with-toys
  "Playing with toys": "playing-with-toys",
  "Playtime with toys": "playing-with-toys",
  
  // being-center-of-attention
  "Being the center of attention": "being-center-of-attention",
  
  // -------------------------------------------------------------------------
  // Generic Categories
  // -------------------------------------------------------------------------
  
  // canine-sports
  "Canine sports": "canine-sports",
  "Canine Sports": "canine-sports",
  "Canine sports (Agility, Rally, Obedience)": "canine-sports",
  "Dog sports": "canine-sports",
  "Dog Sports": "canine-sports",
  
  // performance-trials
  "Performance Trials": "performance-trials",
  
  // -------------------------------------------------------------------------
  // Additional variations found in database (compound/edge cases)
  // -------------------------------------------------------------------------
  
  // Compound activities - map to primary activity
  "Games of fetch and Frisbee": "fetch",
  "Playing fetch or frisbee": "fetch",
  "Going for walks and runs": "walking",
  "Daily walks and runs": "walking",
  "Long walks and running": "walking",
  "Walks and runs in cool weather": "walking",
  "Running with owner": "running",
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Normalize a single activity string to its canonical form.
 * Returns null if no mapping exists.
 */
export function normalizeActivity(activity: string): CanonicalActivity | null {
  return ACTIVITY_NORMALIZATION[activity] ?? null;
}

/**
 * Normalize an array of activities, deduplicating after normalization.
 * Unmapped activities are preserved as-is.
 */
export function normalizeActivities(activities: string[]): string[] {
  const normalized = activities.map(activity => {
    const canonical = ACTIVITY_NORMALIZATION[activity];
    return canonical ?? activity; // Keep original if no mapping
  });
  
  // Deduplicate while preserving order
  return [...new Set(normalized)];
}

/**
 * Get all unmapped activities from an array.
 */
export function getUnmappedActivities(activities: string[]): string[] {
  return activities.filter(activity => !ACTIVITY_NORMALIZATION[activity]);
}

/**
 * Build reverse lookup: canonical → all variations
 */
export function getVariationsForCanonical(canonical: CanonicalActivity): string[] {
  return Object.entries(ACTIVITY_NORMALIZATION)
    .filter(([, value]) => value === canonical)
    .map(([key]) => key);
}
