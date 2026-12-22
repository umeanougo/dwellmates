import { blank, type Person } from "@/modules/profiles";
import { emptyListing, type Property } from "@/modules/properties";
import { labels } from "@/modules/locations";
import { pets } from "@/modules/preferences";
export const personas = [
  { id: "p19", name: "Alex", role: "Find a roommate" },
  { id: "p0", name: "Maya", role: "Offer a room" },
  { id: "provider", name: "Jordan", role: "Manage rentals" },
  { id: "developer", name: "Dev", role: "Developer dashboard" },
];
const names =
  "Maya|Leo|Amara|Evan|Sophie|Ravi|Camila|Andre|Priya|Owen|Ruby|Ben|June|Eli|Ada|Jack|Nisha|Sam|Lucy|Alex".split(
    "|",
  );
const bios = [
  "I design books and usually start the day with a run by the lake. Looking for someone to share a sunny two-bedroom and the occasional pasta night.",
  "Coffee nerd and amateur climber. I work downtown and like a quiet place to come home to after the gym.",
  "I'm a grad student who loves film nights and weekend markets. My cat Pepper mostly keeps to herself.",
  "I'm a UX researcher, a reliable plant sitter and a big fan of cooking together on Sundays.",
  "I teach music at a studio, cycle to work and unwind at home with a good mystery novel.",
  "Finishing my engineering degree. I love a tidy kitchen and my dog Chai loves long walks.",
  "I'm a freelance illustrator. I enjoy sharing meals, but I also appreciate my alone time.",
  "I work in publishing near the subway and spend most weekends exploring the city with my camera.",
  "I'm a nurse on rotating shifts. Blackout curtains and considerate housemates are my top priorities.",
  "New to the GTA for work. Looking for a relaxed home and someone to explore local trails with.",
  "Studying urban planning and always up for a board game. I keep shared spaces tidy.",
  "I work from a studio a few days a week. At home I'm usually reading or testing a new recipe.",
  "I'm a software developer and weekend baker. Happy to share sourdough and split chores.",
  "Freelance photographer with a pretty steady routine. I like bike rides and small dinner parties.",
  "I'm a researcher with a soft spot for rescue pets and a growing collection of houseplants.",
  "Starting a new job in the west end. I keep an early schedule and play rec soccer after work.",
  "Studying design. I love thrifting, making chai and finding new spots to sketch.",
  "I work in community arts. Looking for a quiet spot with good light and friendly company.",
  "I'm in marketing, mostly in the office. I like hosting a few friends for dinner once a month.",
  "I work in tech and love getting outside. Looking for a calm, clean home with good transit.",
];
const districts =
  "mimico downtown-toronto liberty-village north-york etobicoke scarborough port-credit the-annex york markham islington vaughan city-centre queen-west east-york brampton oakville king-west humber-bay-shores toronto".split(
    " ",
  );
export function fixtures(now: number) {
  const when = (i: number) =>
    new Date(
      Date.UTC(
        new Date(now).getUTCFullYear(),
        new Date(now).getUTCMonth() + 1 + (i % 3),
        i % 4 === 3 ? 15 : 1,
      ),
    )
      .toISOString()
      .slice(0, 10);
  const people: Person[] = names.map((name, i) => ({
    ...blank,
    id: "p" + i,
    created: now - i * 3600000,
    name,
    bio: bios[i],
    photo: "/images/person" + i + ".webp",
    job: i % 4 === 2 ? "Student" : i % 6 === 0 ? "Self-employed" : "Employed",
    intents:
      i === 19
        ? ["team", "room", "unit"]
        : i % 4 === 0
          ? ["host"]
          : i % 3 === 0
            ? ["room"]
            : ["team", "room"],
    locations: i === 19 ? ["toronto", "mississauga"] : [districts[i]],
    min: i === 19 ? 900 : 800 + (i % 6) * 100,
    max: i === 19 ? 1650 : 1400 + (i % 5) * 100,
    unitMax: i === 19 ? 2700 : 0,
    move: when(i === 19 ? 0 : i),
    lease: i % 4 === 2 ? "6 months" : "12 months",
    pet: i % 6 === 2 ? "Cat" : i % 6 === 5 && i !== 19 ? "Dog" : "None",
    accepts: i % 5 === 1 ? [] : [...pets],
    hard: i % 5 === 1 ? ["budget", "location", "pets"] : ["budget", "location"],
    traits: {
      smoke: i === 17 ? "Outdoors only" : "Non-smoker",
      work: i % 3 ? "Hybrid" : "Remote",
      sleep: i % 2 ? "Early bird" : "Night owl",
      clean: i % 4 ? "Tidy" : "Very tidy",
      social: i % 2 ? "Balanced" : "Sociable",
      guests: "Sometimes",
      noise: "Quiet",
    },
    wants: {
      smoke: "Non-smoker",
      sleep: "Early bird",
      clean: "Tidy",
      social: "Balanced",
    },
  }));
  people.push(
    ...personas
      .slice(2)
      .map(({ id, name }) => ({
        ...blank,
        id,
        name,
        created: now,
        intents: ["list"] as Person["intents"],
      })),
  );
  const titles = [
    "Sunlit room by the lake",
    "Skyline condo with lake views",
    "Plant-filled corner bedroom",
    "Loft with exposed brick",
    "Quiet room near the subway",
    "Modern suite in Port Credit",
    "Colourful west-end flat",
    "Loft bedroom with skylights",
    "Panoramic city views",
    "Garden-facing bedroom",
    "Classic brick townhouse",
    "Bright lower-level suite",
    "Room near the waterfront",
    "Open kitchen and terrace",
    "Private room with a study nook",
    "Family home near the park",
  ];
  const homes: Property[] = titles.map((title, i) => {
    const unit = [1, 3, 5, 8, 10, 11, 13, 15].includes(i);
    const area =
      "mimico downtown-toronto the-annex king-west north-york port-credit queen-west islington cityplace cooksville streetsville scarborough humber-bay-shores richmond-hill city-centre ajax".split(
        " ",
      )[i];
    return {
      ...emptyListing,
      id: "h" + i,
      owner:
        (
          { 0: "p0", 4: "p4", 7: "p8", 9: "p12", 12: "p16" } as Record<
            number,
            string
          >
        )[i] || "provider",
      title,
      description:
        "Settle into a light-filled " +
        (unit ? "home" : "shared home") +
        " in " +
        labels[area] +
        ". " +
        [
          "A short walk to local cafés and trails. The large windows catch the afternoon sun.",
          "Close to transit and groceries, with plenty of storage and a quiet spot to work.",
          "A peaceful residential street with a neighbourhood park just around the corner.",
        ][i % 3],
      area,
      type:
        i === 11
          ? "Basement apartment"
          : i === 10
            ? "Townhouse"
            : i === 15
              ? "Detached house"
              : i % 2
                ? "Condominium"
                : "Apartment",
      offer: unit
        ? "Entire property"
        : i === 6
          ? "Shared room"
          : "Private room",
      basis: unit ? "Entire unit" : i === 6 ? "Per person" : "Per room",
      rent: [
        1250, 2450, 1150, 2650, 1300, 2100, 850, 1050, 2850, 1100, 3400, 1800,
        1450, 2500, 950, 3700,
      ][i],
      utilities: i % 3 !== 1,
      furnished: i % 3 !== 2,
      beds: unit ? (i % 3) + 1 : 2,
      baths: i % 3 === 1 ? 2 : 1,
      spaces: i === 6 ? 2 : 1,
      available: when(i),
      lease: i % 3 ? "12 months" : "6 months",
      photos: ["/images/home" + i + ".webp"],
      access: i % 2 ? "Step-free entrance" : "Stairs at entrance",
      pets: i === 2 ? ["Cat"] : [],
      allows: i % 3 ? [...pets] : ["Cat"],
      amenities:
        i % 2
          ? ["Laundry", "Gym", "Balcony", "Elevator"]
          : ["Laundry", "Parking", "Air conditioning"],
      status: "Published",
      created: now - i * 7200000,
    };
  });
  return { people, homes };
}
