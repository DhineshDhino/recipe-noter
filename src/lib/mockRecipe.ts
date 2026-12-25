import { Recipe } from './types'; // Assuming we export the schema types

export const mockAdaiRecipe: Recipe = {
  id: "recipe_adai_001",
  name: "Adai",
  baseYield: 4, // Assuming this serves 4 people
  mealSlots: ['breakfast', 'snack', 'dinner'],
  dietary: ['vegetarian', 'vegan', 'gluten_free', 'high_protein'],
  difficulty: 'medium',
  versionHistory: [
    {
      versionName: "Amma's Soft Version",
      author: "Amma",
      timestamp: "2023-01-01T00:00:00Z",
    }
  ],
  masterIngredients: [
    { id: "ing_raw_rice", defaultName: "Raw Rice", translations: [{ language: "Tamil", name: "பச்சரிசி" }, { language: "Hindi", name: "कच्चा चावल" }], substitutions: [{ name: "Idli Rice", ratioNote: "1:1 ratio" }, { name: "Sona Masoori", ratioNote: "1:1 ratio" }] },
    { id: "ing_boiled_rice", defaultName: "Boiled Rice", translations: [{ language: "Tamil", name: "புழுங்கல் அரிசி" }, { language: "Hindi", name: "उबला चावल" }], substitutions: [{ name: "Idli Rice", ratioNote: "1:1 ratio" }, { name: "Raw Rice", ratioNote: "Use raw rice + 10% water" }] },
    { id: "ing_toor_dal", defaultName: "Toor Dal", translations: [{ language: "Tamil", name: "துவரம் பருப்பு" }, { language: "Hindi", name: "तूर दाल" }], substitutions: [{ name: "Yellow Moong Dal", ratioNote: "1:1 for lighter crisp" }] },
    { id: "ing_urad_dal", defaultName: "Urad Dal", translations: [{ language: "Tamil", name: "உளுத்தம் பருப்பு" }, { language: "Hindi", name: "उड़द दाल" }] },
    { id: "ing_moong_dal", defaultName: "Moong Dal", translations: [{ language: "Tamil", name: "பாசிப் பருப்பு" }, { language: "Hindi", name: "मूंग दाल" }] },
    { id: "ing_chana_dal", defaultName: "Chana Dal", translations: [{ language: "Tamil", name: "கடலைப் பருப்பு" }, { language: "Hindi", name: "चना दाल" }] },
    { id: "ing_ginger", defaultName: "Ginger", translations: [{ language: "Tamil", name: "இஞ்சி" }, { language: "Hindi", name: "अदरक" }], substitutions: [{ name: "Dry Ginger Powder (Sukku)", ratioNote: "½ tsp per 1 inch fresh" }] },
    { id: "ing_asafoetida", defaultName: "Asafoetida", translations: [{ language: "Tamil", name: "பெருங்காயம்" }, { language: "Hindi", name: "हींग" }] },
    { id: "ing_green_chilli", defaultName: "Green Chilli", translations: [{ language: "Tamil", name: "பச்சை மிளகாய்" }, { language: "Hindi", name: "हरी मिर्च" }] },
    { id: "ing_dry_red_chilli", defaultName: "Dry Red Chilli", translations: [{ language: "Tamil", name: "வரமிளகாய்" }, { language: "Hindi", name: "सूखी लाल मिर्च" }] },
    { id: "ing_curry_leaves", defaultName: "Curry Leaves", translations: [{ language: "Tamil", name: "கருவேப்பிலை" }, { language: "Hindi", name: "कढ़ी पत्ता" }] },
    { id: "ing_salt", defaultName: "Salt", translations: [{ language: "Tamil", name: "உப்பு" }, { language: "Hindi", name: "नमक" }] },
    { id: "ing_coriander", defaultName: "Coriander Leaves", translations: [{ language: "Tamil", name: "கொத்தமல்லி" }, { language: "Hindi", name: "धनिया पत्ती" }] },
    { id: "ing_drumstick_leaves", defaultName: "Drumstick Leaves", translations: [{ language: "Tamil", name: "முருங்கைக்கீரை" }, { language: "Hindi", name: "सहजन की पत्तियां" }], substitutions: [{ name: "Finely Chopped Spinach / Methi", ratioNote: "1:1 ratio" }] },
    { id: "ing_onion", defaultName: "Onion", translations: [{ language: "Tamil", name: "வெங்காயம்" }, { language: "Hindi", name: "प्याज" }], substitutions: [{ name: "Shallots / Small Onions", ratioNote: "1:1 for extra sweetness" }] },
  ],
  requiredEquipment: [
    "Grinder / Mixer Grinder",
    "Dosa Tawa",
    "Spatula",
    "Multiple soaking bowls"
  ],
  ratioGroups: [
    {
      id: "ratio_rice",
      name: "Rice Blend (1:1)",
      members: [
        { ingredientId: "ing_raw_rice", parts: 1 },
        { ingredientId: "ing_boiled_rice", parts: 1 }
      ],
      isStrict: true
    },
    {
      id: "ratio_dal",
      name: "Dal Blend (1:1:1:1)",
      members: [
        { ingredientId: "ing_toor_dal", parts: 1 },
        { ingredientId: "ing_urad_dal", parts: 1 },
        { ingredientId: "ing_moong_dal", parts: 1 },
        { ingredientId: "ing_chana_dal", parts: 1 }
      ],
      isStrict: true
    },
    {
      id: "ratio_rice_to_dal",
      name: "Rice to Dal Ratio (1:0.5)",
      members: [
        { ingredientId: "ing_raw_rice", parts: 1 }, // Representing the rice group
        { ingredientId: "ing_toor_dal", parts: 0.5 } // Representing the dal group
      ],
      isStrict: false
    }
  ],
  prepBlocks: [
    {
      name: "Soaking",
      totalDurationInMinutes: 240, // 4 hours from CSV
      ingredients: [
        { ingredientId: "ing_raw_rice", quantity: 100, unit: "g", isOptional: false, isCritical: true, tags: [] },
        { ingredientId: "ing_boiled_rice", quantity: 100, unit: "g", isOptional: false, isCritical: true, tags: [] },
        { ingredientId: "ing_toor_dal", quantity: 25, unit: "g", isOptional: false, isCritical: true, tags: [] },
        { ingredientId: "ing_urad_dal", quantity: 25, unit: "g", isOptional: false, isCritical: true, tags: [] },
        { ingredientId: "ing_moong_dal", quantity: 25, unit: "g", isOptional: true, isCritical: false, tags: [] }, // CSV noted as optional
        { ingredientId: "ing_chana_dal", quantity: 25, unit: "g", isOptional: false, isCritical: true, tags: [] },
      ],
      steps: [
        {
          text: "Wash all ingredients thoroughly.",
          duration: { value: 5, isYieldDependent: true },
          isCritical: false
        },
        {
          text: "Soak all prep ingredients separately in bowls.",
          duration: { value: 5, isYieldDependent: false },
          isCritical: false
        }
      ]
    },
    {
      name: "Grinding the Batter",
      totalDurationInMinutes: 22, // Estimated time for grinding
      ingredients: [
        { ingredientId: "ing_green_chilli", quantity: 3, unit: "count", isOptional: false, tags: ["spice"] },
        { ingredientId: "ing_dry_red_chilli", quantity: 3, unit: "count", isOptional: false, tags: ["spice"] },
        { ingredientId: "ing_ginger", quantity: 15, unit: "g", isOptional: false, tags: ["spice"] },
        { ingredientId: "ing_curry_leaves", quantity: 1, unit: "handful", isOptional: false, tags: [] },
        { ingredientId: "ing_asafoetida", quantity: 0.5, unit: "tsp", isOptional: false, tags: [] },
        { ingredientId: "ing_salt", quantity: 10, unit: "g", isOptional: false, tags: [] },
      ],
      steps: [
        {
          text: "Put green chilli, ginger, curry leaves, and dry red chilli in grinder and grind until smushy.",
          duration: { value: 5, isYieldDependent: false },
          isCritical: true // Important process step noted in CSV
        },
        {
          text: "Add both soaked rice types into the grinder. Grind until coarse.",
          duration: { value: 10, isYieldDependent: true },
          isCritical: true // The order is critical
        },
        {
          text: "Add all the soaked dal varieties. Grind until the correct slightly coarse consistency.",
          duration: { value: 5, isYieldDependent: true },
          isCritical: true,
          images: [
            {
              url: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80",
              caption: "Semi-coarse batter texture with visible crushed dal flecks",
              stage: "while_cooking",
            },
          ],
        },
        {
          text: "Add asafoetida and salt right before taking it out of the grinder.",
          duration: { value: 2, isYieldDependent: false },
          isCritical: false
        }
      ]
    }
  ],
  passiveBlocks: [
    {
      name: "Batter Fermentation / Resting",
      totalDurationInMinutes: 720, // 12 hours from CSV
      ingredients: [],
      steps: [
        {
          text: "Allow the batter to rest before cooking.",
          duration: { value: 720, isYieldDependent: false }, // 12 hours from CSV "prep time to cooking"
          isCritical: false
        }
      ]
    }
  ],
  cookBlocks: [
    {
      name: "Making Adai",
      totalDurationInMinutes: 15, // 15 mins from CSV
      ingredients: [
        { ingredientId: "ing_onion", quantity: 100, unit: "g", isOptional: false, tags: [] },
        { ingredientId: "ing_drumstick_leaves", quantity: 1, unit: "handful", isOptional: true, tags: [] },
        { ingredientId: "ing_coriander", quantity: 1, unit: "handful", isOptional: true, tags: [] },
      ],
      steps: [
        {
          text: "Mix chopped onions, drumstick leaves, and coriander into the rested batter.",
          duration: { value: 2, isYieldDependent: true },
          isCritical: false
        },
        {
          text: "Heat Dosa Tawa. Pour a ladle of batter and spread it like a thick dosa.",
          duration: { value: 1, isYieldDependent: false },
          heat: { intensity: "Medium" },
          isCritical: false,
          images: [
            {
              url: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80",
              caption: "Evenly spread thick batter on hot tawa with oil drizzled around edges",
              stage: "while_cooking",
            },
          ],
        },
        {
          text: "Cook until golden brown on both sides.",
          duration: { value: 5, isYieldDependent: false },
          isCritical: false,
          images: [
            {
              url: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
              caption: "Crispy golden brown crust with roasted edges and tender core",
              stage: "after_step",
            },
          ],
        }
      ]
    }
  ],
  pairings: [
    "Vellam and butter",
    "Idly molaga podi",
    "Avial"
  ],
  locales: {
    ta: {
      name: "அடை",
      versionName: "அம்மாவின் மென்மையான செய்முறை",
      requiredEquipment: [
        "கிரைண்டர் / மிக்ஸி",
        "தோசைக் கல்",
        "தோசைத் திருப்பி",
        "ஊறவைக்கும் பாத்திரங்கள்",
      ],
      pairings: ["வெல்லம் மற்றும் வெண்ணெய்", "இட்லி மிளகாய்ப் பொடி", "அவியல்"],
      prepBlocks: [
        {
          name: "ஊறவைத்தல்",
          steps: [
            { text: "எல்லா பொருட்களையும் நன்றாகக் கழுவவும்." },
            { text: "தயாரிப்பு பொருட்களை தனித்தனி பாத்திரங்களில் ஊற வைக்கவும்." },
          ],
        },
        {
          name: "மாவு அரைத்தல்",
          steps: [
            { text: "பச்சை மிளகாய், இஞ்சி, கருவேப்பிலை, வரமிளகாய் சேர்த்து கொரகொரப்பாக அரைக்கவும்." },
            { text: "ஊறவைத்த இருவகை அரிசியையும் சேர்த்து கரகரப்பாக அரைக்கவும்." },
            {
              text: "ஊறவைத்த பருப்பு வகைகளைச் சேர்த்து சற்று கரகரப்பான பதத்தில் அரைக்கவும்.",
              imageCaptions: ["நொறுங்கிய பருப்புத் துகள்களுடன் கூடிய கரகரப்பான அடை மாவு"],
            },
            { text: "மாவை எடுப்பதற்கு முன் பெருங்காயம் மற்றும் உப்பு சேர்க்கவும்." },
          ],
        },
      ],
      passiveBlocks: [
        {
          name: "மாவு ஊறுதல் / ஓய்வு",
          steps: [{ text: "சமைப்பதற்கு முன் மாவை 12 மணி நேரம் ஓய்வாக வைக்கவும்." }],
        },
      ],
      cookBlocks: [
        {
          name: "அடை சுடுதல்",
          steps: [
            { text: "நறுக்கிய வெங்காயம், முருங்கைக்கீரை, கொத்தமல்லி சேர்த்து கலக்கவும்." },
            {
              text: "தோசைக் கல்லை சூடாக்கி ஒரு கரண்டி மாவு ஊற்றி தடிமனாக பரப்பவும்.",
              imageCaptions: ["சூடான கல்லில் ஓரங்களில் எண்ணெய் விட்டு பரப்பப்பட்ட மாவு"],
            },
            {
              text: "இருபுறமும் பொன்னிறமாக மொறுமொறுப்பாக வேக வைக்கவும்.",
              imageCaptions: ["மொறுமொறுப்பான பொன்னிற ஓரங்களுடன் தயாரான அடை"],
            },
          ],
        },
      ],
    },
    hi: {
      name: "अडई (मिश्रित दाल डोसा)",
      versionName: "अम्मा की नरम रेसिपी",
      requiredEquipment: [
        "ग्राइंडर / मिक्सर ग्राइंडर",
        "डोसा तवा",
        "स्पैचुला / कलछी",
        "भिगोने के कटोरे",
      ],
      pairings: ["गुड़ और मक्खन", "इडली पोडी", "अवियल"],
      prepBlocks: [
        {
          name: "भिगोना",
          steps: [
            { text: "सभी सामग्री को अच्छी तरह धो लें।" },
            { text: "तैयारी की सभी सामग्री को अलग-अलग कटोरों में भिगो दें।" },
          ],
        },
        {
          name: "बैटर पीसना",
          steps: [
            { text: "हरी मिर्च, अदरक, कढ़ी पत्ता और सूखी लाल मिर्च को दरदरा पीस लें।" },
            { text: "भिगोए हुए दोनों प्रकार के चावल डालकर दरदरा पीसें।" },
            {
              text: "सभी भिगोई हुई दालें डालकर हल्का दरदरा बैटर बना लें।",
              imageCaptions: ["दरदरे दाल के दानों वाला अडई बैटर"],
            },
            { text: "ग्राइंडर से निकालने से ठीक पहले हींग और नमक मिलाएं।" },
          ],
        },
      ],
      passiveBlocks: [
        {
          name: "बैटर विश्राम / किण्वन",
          steps: [{ text: "पकाने से पहले बैटर को 12 घंटे तक ढककर रखें।" }],
        },
      ],
      cookBlocks: [
        {
          name: "अडई सेंकना",
          steps: [
            { text: "बैटर में बारीक कटा प्याज, सहजन की पत्तियां और धनिया पत्ती मिलाएं।" },
            {
              text: "डोसा तवा गर्म करें। एक कलछी बैटर डालकर मोटे डोसे की तरह फैलाएं।",
              imageCaptions: ["गर्म तवे पर किनारों पर तेल के साथ फैला हुआ बैटर"],
            },
            {
              text: "दोनों तरफ से सुनहरा और कुरकुरा होने तक पकाएं।",
              imageCaptions: ["सुनहरे कुरकुरे किनारों के साथ तैयार अडई"],
            },
          ],
        },
      ],
    },
  },
};
