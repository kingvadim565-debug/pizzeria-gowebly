// Dane menu pizzerii „Barney” — źródło: cennik właściciela.
// Ceny w złotych (konwersja na grosze w seed.ts). null = rozmiar niedostępny.

export const SIZES = [
  { id: "S", label: "Mała", cm: 24, sortOrder: 1 },
  { id: "M", label: "Średnia", cm: 30, sortOrder: 2 },
  { id: "L", label: "Duża", cm: 35, sortOrder: 3 },
  { id: "XL", label: "Gigant", cm: 44, sortOrder: 4 },
] as const;

export type PizzaSeed = {
  no: string;
  name: string;
  slug: string;
  ingredients: string[];
  /** [S 24 cm, M 30 cm, L 35 cm, XL 44 cm] */
  prices: [number | null, number | null, number | null, number | null];
  badge?: string;
  note?: string;
  seasonal?: boolean;
};

export const PIZZA_CATEGORIES: {
  slug: string;
  name: string;
  items: PizzaSeed[];
}[] = [
  {
    slug: "barney",
    name: "Pizza „Barney” — na grubym cieście",
    items: [
      {
        no: "1",
        name: "Margherita",
        slug: "margherita",
        ingredients: ["mozzarella", "parmezan"],
        prices: [22, 34, 43, 57],
      },
      {
        no: "2",
        name: "Nowojorska",
        slug: "nowojorska",
        ingredients: ["mozzarella", "pieczarki", "cebula"],
        prices: [23, 35, 46, 59],
      },
      {
        no: "3",
        name: "Z boczkiem",
        slug: "z-boczkiem",
        ingredients: ["mozzarella", "boczek", "cebula", "parmezan"],
        prices: [23, 35, 46, 59],
      },
      {
        no: "4",
        name: "Wegetariańska",
        slug: "wegetarianska",
        ingredients: [
          "mozzarella",
          "pieczarki",
          "pomidor",
          "kukurydza",
          "cebula",
          "groszek",
          "czarne oliwki",
          "papryka",
          "rukola",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "5",
        name: "Meksykańska",
        slug: "meksykanska",
        ingredients: [
          "mozzarella",
          "mięso",
          "chili",
          "fasola czerwona",
          "papryka ostra",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "6",
        name: "8 serów",
        slug: "8-serow",
        ingredients: [
          "mozzarella",
          "ementaler",
          "cheddar",
          "parmezan",
          "feta",
          "brie",
          "gorgonzola",
          "ser wędzony",
        ],
        note: "+ ser w brzegu w cenie",
        prices: [null, null, 52, 65],
      },
      {
        no: "7",
        name: "Z kiełbasą",
        slug: "z-kielbasa",
        ingredients: ["mozzarella", "kiełbasa", "pieczarki", "pieprz", "cebula"],
        prices: [25, 37, 50, 64],
      },
      {
        no: "8",
        name: "Burger",
        slug: "burger",
        ingredients: [
          "mozzarella",
          "mielona wołowina",
          "boczek",
          "cebula",
          "pieprz",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "9",
        name: "Hawajska",
        slug: "hawajska",
        ingredients: ["mozzarella", "szynka", "ananas"],
        prices: [25, 37, 50, 64],
      },
      {
        no: "10",
        name: "Grecka",
        slug: "grecka",
        ingredients: [
          "mozzarella",
          "szynka",
          "ser typu feta",
          "pomidor",
          "oregano",
          "oliwki",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "11",
        name: "Morska",
        slug: "morska",
        ingredients: ["mozzarella", "tuńczyk", "pieczarki", "papryka", "parmezan"],
        prices: [25, 37, 50, 64],
      },
      {
        no: "12",
        name: "Pepperoni",
        slug: "pepperoni",
        ingredients: ["mozzarella", "salami pepperoni"],
        prices: [25, 37, 50, 64],
      },
      {
        no: "13",
        name: "Buffalo",
        slug: "buffalo",
        ingredients: [
          "mozzarella",
          "biała mozzarella",
          "kurczak w sosie słodko-pikantnym",
          "suszone pomidory",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "14",
        name: "Z kurczakiem",
        slug: "z-kurczakiem",
        ingredients: [
          "mozzarella",
          "pierś z kurczaka",
          "ananas",
          "migdały",
          "parmezan",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "15",
        name: "Grillowa",
        slug: "grillowa",
        ingredients: ["mozzarella", "kurczak w sosie grillowym", "parmezan"],
        prices: [25, 37, 50, 64],
      },
      {
        no: "16",
        name: "Amerykańska",
        slug: "amerykanska",
        badge: "NAJPOPULARNIEJSZA",
        ingredients: ["mozzarella", "szynka", "pieczarki", "papryka", "cebula"],
        prices: [25, 37, 50, 64],
      },
      {
        no: "17",
        name: "Europejska",
        slug: "europejska",
        ingredients: ["mozzarella", "szynka", "wieprzowina", "pieczarki"],
        prices: [25, 37, 50, 64],
      },
      {
        no: "18",
        name: "Kebab",
        slug: "kebab",
        ingredients: [
          "mozzarella",
          "kebab",
          "ogórek",
          "pieczarki",
          "kukurydza",
          "cebula",
          "papryka",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "19",
        name: "Carbonara",
        slug: "carbonara",
        ingredients: [
          "sos biały",
          "mozzarella",
          "boczek",
          "parmezan",
          "pieczarki",
          "cebula",
          "suszone pomidory",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "20",
        name: "Gorgonzola",
        slug: "gorgonzola",
        ingredients: [
          "mozzarella",
          "ser gorgonzola",
          "szynka długodojrzewająca",
          "rukola",
        ],
        prices: [25, 37, 52, 65],
      },
      {
        no: "21",
        name: "Wiejska-Mięsna",
        slug: "wiejska-miesna",
        ingredients: [
          "mozzarella",
          "szynka",
          "salami pepperoni",
          "wieprzowina",
          "boczek",
        ],
        prices: [25, 37, 52, 65],
      },
      {
        no: "22",
        name: "Supreme",
        slug: "supreme",
        badge: "POLECANA",
        ingredients: [
          "podwójna mozzarella",
          "szynka",
          "salami pepperoni",
          "cebula",
          "pomidor",
          "papryka",
          "pieczarki",
        ],
        prices: [26, 39, 53, 68],
      },
      {
        no: "23A",
        name: "Sezonowa: Z frytkami",
        slug: "sezonowa-z-frytkami",
        seasonal: true,
        ingredients: [
          "sos czosnkowy / mieszany / chilli (do wyboru)",
          "frytki",
          "ser",
          "kebab",
          "papryka",
          "cebula",
          "ogórek",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "23B",
        name: "Sezonowa: Z brokułem",
        slug: "sezonowa-z-brokulem",
        seasonal: true,
        ingredients: [
          "biały sos",
          "mozzarella",
          "brokuły",
          "boczek",
          "cebula",
          "ser sałatkowy typu feta",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "23C",
        name: "Sezonowa: Gyros",
        slug: "sezonowa-gyros",
        seasonal: true,
        ingredients: [
          "kurczak marynowany w przyprawach",
          "mozzarella",
          "papryka",
          "cebula",
          "kukurydza",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "23D",
        name: "Sezonowa: Ze szparagami",
        slug: "sezonowa-ze-szparagami",
        seasonal: true,
        badge: "NOWOŚĆ",
        ingredients: [
          "sos czosnkowy",
          "mozzarella",
          "szynka długodojrzewająca",
          "pomidorki koktajlowe",
          "szparagi",
        ],
        prices: [25, 37, 50, 64],
      },
      {
        no: "23E",
        name: "Calzone",
        slug: "calzone",
        seasonal: true,
        note: "gruby spód, pizza przykryta cienkim ciastem",
        ingredients: ["szynka", "pieczarki", "mozzarella"],
        prices: [25, 37, 50, null],
      },
    ],
  },
  {
    slug: "wloska",
    name: "Pizza „Włoska” — na cienkim cieście",
    items: [
      {
        no: "24",
        name: "Rimini",
        slug: "rimini",
        ingredients: ["mozzarella", "boczek", "pieczarki", "cebula"],
        prices: [22, 34, 43, 52],
      },
      {
        no: "25",
        name: "Capriciosa",
        slug: "capriciosa",
        ingredients: ["mozzarella", "szynka", "pieczarki", "pomidory koktajlowe"],
        prices: [22, 34, 43, 52],
      },
      {
        no: "26",
        name: "Parma",
        slug: "parma",
        ingredients: ["mozzarella", "kurczak", "pieczarki", "kukurydza"],
        prices: [22, 34, 43, 52],
      },
    ],
  },
];

export const EXTRAS: {
  kind: "DODATKOWY_SER" | "DODATKOWY_SKLADNIK" | "SER_W_BRZEGU";
  label: string;
  prices: [number | null, number | null, number | null, number | null];
}[] = [
  { kind: "DODATKOWY_SER", label: "Dodatkowy ser", prices: [2, 3, 4, 6] },
  {
    kind: "DODATKOWY_SKLADNIK",
    label: "Dodatkowy składnik",
    prices: [2, 3, 4, 5],
  },
  { kind: "SER_W_BRZEGU", label: "Ser w brzegu", prices: [null, null, 5, 6] },
];

export const SAUCES = [
  "pomidorowy",
  "czosnkowy",
  "ketchup",
  "grillowy",
  "chilli",
  "słodko-pikantny",
  "firmowy",
  "serowy",
  "bazyliowy",
];

export const SAUCE_PRICE = 5;

export const PIEROGI = {
  slug: "pierogi",
  name: "Pierogi z pieca",
  note: "1 porcja = 5 szt. Podawane z zasmażaną cebulką, posypane parmezanem.",
  items: [
    { name: "Ruskie", price: 15 },
    { name: "Z mięsem", price: 15 },
    { name: "Z kapustą i grzybami", price: 15 },
    { name: "Z serem", price: 15 },
    { name: "Z fetą i szpinakiem", price: 15 },
  ],
};

export type PrzystawkaSeed = {
  name: string;
  price?: number;
  variants?: { label: string; price: number }[];
  ingredients?: string[];
};

export const PRZYSTAWKI: {
  slug: string;
  name: string;
  badge: string;
  items: PrzystawkaSeed[];
} = {
  slug: "przystawki",
  name: "Małe co nieco przed pizzą",
  badge: "NOWOŚĆ",
  items: [
    {
      name: "Stripsy",
      variants: [
        { label: "3 szt.", price: 15 },
        { label: "6 szt.", price: 25 },
      ],
    },
    {
      name: "Stripsy Hot",
      variants: [
        { label: "3 szt.", price: 15 },
        { label: "6 szt.", price: 25 },
      ],
    },
    { name: "Frytki 250 g", price: 10 },
    {
      name: "Sałatka 350 g",
      ingredients: [
        "sałata",
        "pomidorki koktajlowe",
        "czerwona cebula",
        "kurczak",
        "ser sałatkowy",
        "sos czosnkowy lub oliwa",
      ],
      price: 26,
    },
  ],
};

export const NAPOJE = {
  slug: "napoje",
  name: "Napoje",
  note: "Do ceny podstawowej doliczana jest kaucja zwrotna za opakowanie: 0,50 zł — widoczna w koszyku jako osobna pozycja.",
  items: [
    { name: "Coca-Cola 1,0 l", price: 12 },
    { name: "Coca-Cola 0,85 l", price: 10 },
    { name: "Coca-Cola 0,2 l", price: 6 },
    { name: "Pepsi 0,85 l", price: 10 },
    { name: "Pepsi Zero 0,85 l", price: 10 },
    { name: "Pepsi 0,2 l", price: 6 },
    { name: "Sok jabłkowy / pomarańczowy", price: 6 },
    { name: "Tymbark 0,25 l", price: 4 },
    { name: "Woda 0,5 l (gazowana / niegazowana)", price: 4 },
    { name: "Piwo Lech Free 0,0% 0,5 l", badge: "NOWOŚĆ", price: 15 },
  ],
};

export const DEFAULT_SETTINGS = {
  phone: "[UZUPEŁNIJ_TELEFON]",
  hours: "[UZUPEŁNIJ_GODZINY]",
  homeMessage: null,
  onlineOrdersEnabled: true,
  isClosed: false,
};
