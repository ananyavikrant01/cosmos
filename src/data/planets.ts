export interface PlanetInfo {
  id: string;
  name: string;
  type: string;
  /** "rocky" planets get surface exploration, "gas"/"ice" get atmospheric flight */
  category: "rocky" | "gas" | "ice";
  color: string;
  emissiveColor: string;
  /** Visual radius in scene units */
  radius: number;
  /** Orbital distance from the sun in scene units */
  orbitRadius: number;
  /** Sidereal orbital period in Earth days */
  orbitalPeriodDays: number;
  /** Sidereal rotation period in Earth hours (negative = retrograde) */
  rotationPeriodHours: number;
  /** Average orbital velocity in km/s */
  orbitalVelocityKms: number;
  /** Tilt of the rotation axis in degrees */
  axialTilt: number;
  /** Initial orbital angle in radians so planets start spread out */
  startAngle: number;
  hasRings: boolean;
  atmosphere: string;
  facts: {
    diameter: string;
    distanceFromSun: string;
    orbitalPeriod: string;
    dayLength: string;
    temperature: string;
    moons: string;
  };
  description: string;
  /** Interesting scientific facts shown in the exploration sidebar */
  scienceFacts: string[];
}

export const SUN_INFO = {
  name: "Sun",
  description:
    "The star at the heart of our solar system. It contains 99.8% of the system's mass and its gravity holds every planet in orbit.",
  facts: {
    diameter: "1,392,700 km",
    distanceFromSun: "—",
    orbitalPeriod: "—",
    dayLength: "25 days (equator)",
    temperature: "5,500 °C surface / 15 million °C core",
    moons: "—",
  },
};

export const PLANETS: PlanetInfo[] = [
  {
    id: "mercury",
    name: "Mercury",
    type: "Terrestrial planet",
    category: "rocky",
    color: "#9c7a5b",
    emissiveColor: "#5a4433",
    radius: 1.35,
    orbitRadius: 14,
    orbitalPeriodDays: 87.97,
    rotationPeriodHours: 1407.6,
    orbitalVelocityKms: 47.36,
    axialTilt: 0.03,
    startAngle: 0.6,
    hasRings: false,
    atmosphere:
      "Virtually none — a trace exosphere of oxygen, sodium, hydrogen and helium",
    facts: {
      diameter: "4,879 km",
      distanceFromSun: "57.9 million km",
      orbitalPeriod: "88 days",
      dayLength: "59 Earth days",
      temperature: "-173 °C to 427 °C",
      moons: "0",
    },
    description:
      "The smallest planet and the closest to the Sun. Mercury races around its orbit faster than any other planet, yet its slow spin means a single day lasts two of its years.",
    scienceFacts: [
      "Despite being closest to the Sun, Mercury is not the hottest planet — its thin exosphere traps almost no heat.",
      "A single Mercury solar day (sunrise to sunrise) lasts about 176 Earth days, two full Mercury years.",
      "Mercury's orbit is the most eccentric of all eight planets, ranging from 46 to 70 million km from the Sun.",
      "Its massive iron core spans about 85% of the planet's radius, the largest proportion of any planet.",
    ],
  },
  {
    id: "venus",
    name: "Venus",
    type: "Terrestrial planet",
    category: "rocky",
    color: "#e8c37e",
    emissiveColor: "#8a6a33",
    radius: 2.4,
    orbitRadius: 19.5,
    orbitalPeriodDays: 224.7,
    rotationPeriodHours: -5832.5,
    orbitalVelocityKms: 35.02,
    axialTilt: 177.4,
    startAngle: 2.2,
    hasRings: false,
    atmosphere:
      "96.5% carbon dioxide, 3.5% nitrogen, with thick sulfuric acid clouds",
    facts: {
      diameter: "12,104 km",
      distanceFromSun: "108.2 million km",
      orbitalPeriod: "225 days",
      dayLength: "243 Earth days (retrograde)",
      temperature: "465 °C",
      moons: "0",
    },
    description:
      "The hottest planet, wrapped in thick clouds of sulfuric acid. Venus spins backwards compared to almost every other planet, and so slowly that its day outlasts its year.",
    scienceFacts: [
      "Surface pressure on Venus is 92 times that of Earth — equivalent to being 900 m deep in an ocean.",
      "Venus rotates backwards (retrograde): on Venus, the Sun rises in the west and sets in the east.",
      "Its runaway greenhouse effect makes it hotter than Mercury despite being nearly twice as far from the Sun.",
      "A Venusian day (243 Earth days) is longer than its year (225 Earth days).",
    ],
  },
  {
    id: "earth",
    name: "Earth",
    type: "Terrestrial planet",
    category: "rocky",
    color: "#3b82f6",
    emissiveColor: "#1d4ed8",
    radius: 2.5,
    orbitRadius: 26,
    orbitalPeriodDays: 365.26,
    rotationPeriodHours: 23.93,
    orbitalVelocityKms: 29.78,
    axialTilt: 23.5,
    startAngle: 4.1,
    hasRings: false,
    atmosphere:
      "78% nitrogen, 21% oxygen, 1% argon plus trace CO₂ and water vapour",
    facts: {
      diameter: "12,742 km",
      distanceFromSun: "149.6 million km",
      orbitalPeriod: "365.25 days",
      dayLength: "24 hours",
      temperature: "-88 °C to 58 °C",
      moons: "1",
    },
    description:
      "Our home world, the only place in the universe known to harbour life. Liquid water covers 71% of its surface beneath a thin, life-giving atmosphere.",
    scienceFacts: [
      "Earth is the densest planet in the solar system (5.51 g/cm³).",
      "The Moon's gravity stabilises Earth's axial tilt, keeping its climate relatively stable over millions of years.",
      "Earth's magnetic field, generated by its churning iron core, deflects the solar wind and makes life on land possible.",
      "The planet travels about 940 million km around the Sun each year — roughly 107,000 km/h.",
    ],
  },
  {
    id: "mars",
    name: "Mars",
    type: "Terrestrial planet",
    category: "rocky",
    color: "#c1440e",
    emissiveColor: "#7a2a08",
    radius: 1.8,
    orbitRadius: 33,
    orbitalPeriodDays: 686.98,
    rotationPeriodHours: 24.62,
    orbitalVelocityKms: 24.07,
    axialTilt: 25.2,
    startAngle: 5.5,
    hasRings: false,
    atmosphere:
      "95% carbon dioxide, 2.6% nitrogen, 1.9% argon — very thin (0.6% of Earth's pressure)",
    facts: {
      diameter: "6,779 km",
      distanceFromSun: "227.9 million km",
      orbitalPeriod: "687 days",
      dayLength: "24.6 hours",
      temperature: "-153 °C to 20 °C",
      moons: "2",
    },
    description:
      "The Red Planet, stained by iron oxide dust. Mars hosts the tallest volcano in the solar system, Olympus Mons, and may once have flowed with rivers and seas.",
    scienceFacts: [
      "Olympus Mons is the tallest volcano known in the solar system at nearly 22 km high — about 2.5 times Everest.",
      "Valles Marineris, a canyon system on Mars, stretches over 4,000 km and would span the width of the United States.",
      "Mars has polar ice caps of water ice and frozen CO₂ that grow and shrink with the seasons.",
      "Global dust storms on Mars can wrap the entire planet for weeks, powered by sunlight absorbed in the dusty air.",
    ],
  },
  {
    id: "jupiter",
    name: "Jupiter",
    type: "Gas giant",
    category: "gas",
    color: "#c9a26b",
    emissiveColor: "#8a6a3d",
    radius: 6.9,
    orbitRadius: 45,
    orbitalPeriodDays: 4332.59,
    rotationPeriodHours: 9.93,
    orbitalVelocityKms: 13.06,
    axialTilt: 3.1,
    startAngle: 1.3,
    hasRings: false,
    atmosphere:
      "90% hydrogen, 10% helium, with traces of methane, ammonia and water vapour",
    facts: {
      diameter: "139,820 km",
      distanceFromSun: "778.5 million km",
      orbitalPeriod: "12 years",
      dayLength: "9.9 hours",
      temperature: "-108 °C",
      moons: "95",
    },
    description:
      "A gas giant so massive that all the other planets could fit inside it. Its Great Red Spot is a storm larger than Earth that has raged for centuries.",
    scienceFacts: [
      "Jupiter's Great Red Spot is a storm wider than Earth that has been observed continuously since 1831.",
      "It has no solid surface — descending into the atmosphere ends in liquid metallic hydrogen under crushing pressure.",
      "Jupiter's magnetosphere is the largest structure in the solar system after the heliosphere, over 20 times wider than the Sun.",
      "Its moon Europa likely hides a saltwater ocean with twice the water volume of all Earth's seas.",
    ],
  },
  {
    id: "saturn",
    name: "Saturn",
    type: "Gas giant",
    category: "gas",
    color: "#e3c07b",
    emissiveColor: "#94763e",
    radius: 6.0,
    orbitRadius: 58,
    orbitalPeriodDays: 10759.22,
    rotationPeriodHours: 10.66,
    orbitalVelocityKms: 9.68,
    axialTilt: 26.7,
    startAngle: 3.4,
    hasRings: true,
    atmosphere:
      "96% hydrogen, 3% helium, with traces of methane and ammonia",
    facts: {
      diameter: "116,460 km",
      distanceFromSun: "1.43 billion km",
      orbitalPeriod: "29 years",
      dayLength: "10.7 hours",
      temperature: "-138 °C",
      moons: "146",
    },
    description:
      "The jewel of the solar system, encircled by brilliant rings of ice and rock. Saturn is so light that it would float in water — if you could find a large enough ocean.",
    scienceFacts: [
      "Saturn's rings span up to 282,000 km across yet average only about 10–100 metres thick.",
      "Its average density is lower than water — Saturn would float in a bathtub big enough to hold it.",
      "A hexagonal jet stream, wider than four Earths, circles Saturn's north pole — a pattern unique in the solar system.",
      "Winds in Saturn's equatorial atmosphere reach 1,800 km/h, five times stronger than the strongest Earth hurricanes.",
    ],
  },
  {
    id: "uranus",
    name: "Uranus",
    type: "Ice giant",
    category: "ice",
    color: "#a8d8e8",
    emissiveColor: "#5f9bb0",
    radius: 3.9,
    orbitRadius: 69,
    orbitalPeriodDays: 30688.5,
    rotationPeriodHours: -17.24,
    orbitalVelocityKms: 6.8,
    axialTilt: 97.8,
    startAngle: 0.2,
    hasRings: false,
    atmosphere:
      "83% hydrogen, 15% helium, 2% methane (which gives it a blue-green colour)",
    facts: {
      diameter: "50,724 km",
      distanceFromSun: "2.87 billion km",
      orbitalPeriod: "84 years",
      dayLength: "17.2 hours (retrograde)",
      temperature: "-195 °C",
      moons: "28",
    },
    description:
      "An ice giant tipped on its side, rolling around the Sun like a barrel. Uranus has the coldest atmosphere of any planet and faint, vertical rings.",
    scienceFacts: [
      "Uranus is tilted almost 98° — it essentially orbits the Sun lying on its side, giving 21-year-long seasons.",
      "It has the coldest measured atmosphere in the solar system, reaching -224 °C.",
      "Uranus was the first planet discovered with a telescope, by William Herschel in 1781.",
      "Unlike the other giants, Uranus radiates barely any more heat than it receives from the Sun — a standing mystery.",
    ],
  },
  {
    id: "neptune",
    name: "Neptune",
    type: "Ice giant",
    category: "ice",
    color: "#3b5bdb",
    emissiveColor: "#23409c",
    radius: 3.75,
    orbitRadius: 78,
    orbitalPeriodDays: 60182,
    rotationPeriodHours: 16.11,
    orbitalVelocityKms: 5.43,
    axialTilt: 28.3,
    startAngle: 2.9,
    hasRings: false,
    atmosphere:
      "80% hydrogen, 19% helium, 1.5% methane with high-altitude methane ice clouds",
    facts: {
      diameter: "49,244 km",
      distanceFromSun: "4.5 billion km",
      orbitalPeriod: "165 years",
      dayLength: "16.1 hours",
      temperature: "-201 °C",
      moons: "16",
    },
    description:
      "The most distant planet, discovered by mathematics before it was seen by telescope. Neptune whips up the fastest winds in the solar system, reaching 2,100 km/h.",
    scienceFacts: [
      "Neptune's winds reach 2,100 km/h, the fastest in the solar system despite receiving 900 times less sunlight than Earth.",
      "It was predicted mathematically from Uranus's orbital wobble before being observed in 1846.",
      "Neptune has completed just one orbit of the Sun since its discovery — a full Neptunian year passed in 2011.",
      "Its moon Triton orbits backwards and is likely a captured Kuiper Belt object, slowly spiralling inward.",
    ],
  },
];

/** Earth day in seconds used to map accelerated sim time -> simulated date */
export const EARTH_DAY_HOURS = 24;

export function formatSimulatedTime(elapsedDays: number): string {
  const totalDays = Math.max(0, elapsedDays);
  const years = Math.floor(totalDays / 365.25);
  const days = Math.floor(totalDays - years * 365.25);
  const hours = Math.floor((totalDays - Math.floor(totalDays)) * 24);
  if (years <= 0) {
    return `${days.toLocaleString()} d ${hours.toString().padStart(2, "0")} h`;
  }
  return `${years} y ${days.toLocaleString()} d ${hours
    .toString()
    .padStart(2, "0")} h`;
}
