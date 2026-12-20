// Fertilizer doses in kg per hectare [N, P2O5, K2O].
// Source: TNAU Agritech Portal and TNAU Crop Production Guide 2020 (blanket recommendations, Tamil Nadu).
const CROPS = [
  { id: 'rice_cbe', en: 'Rice, transplanted (short duration: Delta and Coimbatore)', ta: 'நெல் (குறுகிய காலம்: டெல்டா, கோவை)', npk: [150, 50, 50], tip: 'splitRice' },
  { id: 'rice_other', en: 'Rice, transplanted (short duration: other districts)', ta: 'நெல் (குறுகிய காலம்: பிற மாவட்டங்கள்)', npk: [120, 40, 40], tip: 'splitRice' },
  { id: 'rice_med', en: 'Rice, transplanted (medium or long duration)', ta: 'நெல் (மத்திய / நீண்ட காலம்)', npk: [150, 50, 50], tip: 'splitRice' },
  { id: 'maize_hyb', en: 'Maize, hybrid (irrigated)', ta: 'மக்காச்சோளம், வீரிய ஒட்டு (இறவை)', npk: [250, 75, 75], tip: 'splitGeneral' },
  { id: 'maize_var', en: 'Maize, variety (irrigated)', ta: 'மக்காச்சோளம், ரகம் (இறவை)', npk: [135, 62.5, 50], tip: 'splitGeneral' },
  { id: 'gnut_irr', en: 'Groundnut (irrigated)', ta: 'நிலக்கடலை (இறவை)', npk: [17, 34, 54], tip: 'splitGeneral' },
  { id: 'gnut_rain', en: 'Groundnut (rainfed)', ta: 'நிலக்கடலை (மானாவாரி)', npk: [10, 10, 45], tip: 'splitGeneral' },
  { id: 'cane', en: 'Sugarcane', ta: 'கரும்பு', npk: [300, 100, 200], tip: 'splitGeneral' }
];
const STATES = ['Tamil Nadu', 'Andhra Pradesh', 'Karnataka', 'Kerala', 'Telangana', 'Maharashtra', 'Gujarat', 'Madhya Pradesh', 'Uttar Pradesh', 'Punjab', 'Haryana', 'Rajasthan', 'West Bengal', 'Bihar', 'Odisha'];
// [name used by Agmarknet, Tamil]
const COMMODITIES = [['Tomato','தக்காளி'],['Onion','வெங்காயம்'],['Potato','உருளைக்கிழங்கு'],['Brinjal','கத்தரிக்காய்'],['Banana','வாழை'],['Coconut','தேங்காய்'],['Paddy(Dhan)(Common)','நெல்'],['Maize','மக்காச்சோளம்'],['Groundnut','நிலக்கடலை'],['Cotton','பருத்தி'],['Turmeric','மஞ்சள்'],['Green Chilli','பச்சை மிளகாய்']];

const TEXT = {
  en: {
    tagline: 'Smart help for your farm', navScan: 'Crop scan', navAdvice: 'Advice', navWeather: 'Weather', navMarket: 'Prices',
    scanTitle: 'Check a crop for disease', scanHelp: 'Take a clear, close photo of the affected leaf in daylight.',
    cropName: 'Crop name (optional)', choosePhoto: '📷 Take or choose a photo', analyse: 'Analyse photo', working: 'Please wait…',
    notPlant: 'This does not look like a plant. Please take a photo of a leaf or crop.', badPhoto: 'The photo is not clear enough. Move closer, use daylight and try again.',
    healthy: 'Looks healthy', conf_high: 'High confidence', conf_medium: 'Medium confidence', conf_low: 'Low confidence',
    symptoms: 'What was seen', actions: 'What to do now', prevention: 'Prevention',
    disclaimer: 'This is an AI estimate and can be wrong. Confirm with your agriculture officer before spraying.',
    recent: 'Recent scans', clear: 'Clear',
    fertTitle: 'Fertilizer calculator', crop: 'Crop', area: 'Land area (acres)', calculate: 'Calculate',
    fertiliser: 'Fertilizer', quantity: 'Total (kg)', urea: 'Urea', dap: 'DAP', mop: 'Potash (MOP)',
    splitRice: 'Apply all DAP before planting. Split urea and potash into 4 equal parts: before planting, tillering, panicle initiation and heading. DAP supplies some nitrogen, so adjust the first urea part.',
    splitGeneral: 'Apply in splits at the right crop stages. Ask your agriculture officer for the timing for your crop.',
    soil: 'These are general Tamil Nadu (TNAU) doses. A soil test gives a better figure for your field.',
    askTitle: 'Ask a farming question', ask: 'Ask', aiNote: 'AI answer. Check important decisions with an expert.',
    weatherTitle: 'Weather and irrigation', town: 'Village or town', search: 'Search', myLocation: 'Use my location', noPlace: 'No place found. Try a nearby town.',
    now: 'Now', humidity: 'Humidity', wind: 'Wind', day: 'Day', temp: 'Temp °C', rain: 'Rain mm', chance: 'Chance',
    skip_irrigation: 'Rain is expected in the next 2 days. Hold irrigation.', hot_irrigate: 'Hot and dry. Irrigate in the early morning or evening.',
    check_soil: 'Check soil moisture before irrigating.', no_spray: 'Avoid spraying now: rain or wind may wash or drift it.', spray_ok: 'Rain chance and wind are low. Spraying conditions look suitable.',
    fungal_risk: 'Humidity is high. Watch for fungal disease.', heavy_rain: 'Heavy rain in the forecast. Clear drainage channels.',
    weatherSource: 'Source: Open-Meteo. Updated', priceTitle: 'Market (mandi) prices', state: 'State', commodity: 'Commodity', showPrices: 'Show prices',
    market: 'Market', modal: 'Common ₹', range: 'Range ₹', date: 'Date', noPrices: 'No prices reported for this choice today. Try another commodity or state.',
    perQuintal: 'Rupees per quintal (100 kg). Source: Agmarknet via data.gov.in. Check the date on each row.',
    e_no_ai_key: 'AI is not set up yet. Add GROQ_API_KEY to the .env file and restart.', e_no_price_key: 'Prices are not set up yet. Add DATA_GOV_API_KEY to the .env file and restart.',
    e_network: 'Could not connect. Check your internet and try again.', e_quota: 'The free usage limit is reached. Try again later.', e_bad_key: 'The service rejected the request. Check the API key and model name in .env.',
    e_slow_down: 'Too many requests. Wait one minute.', e_bad_image: 'That image could not be read. Try a JPG or PNG photo.', e_location: 'Location permission was not given. Search by town instead.', e_other: 'Something went wrong. Please try again.'
  },
  ta: {
    tagline: 'உங்கள் பண்ணைக்கு அறிவார்ந்த உதவி', navScan: 'பயிர் ஆய்வு', navAdvice: 'ஆலோசனை', navWeather: 'வானிலை', navMarket: 'விலை',
    scanTitle: 'பயிர் நோய் கண்டறிதல்', scanHelp: 'பாதிக்கப்பட்ட இலையை பகல் வெளிச்சத்தில் அருகில் தெளிவாக படம் எடுக்கவும்.',
    cropName: 'பயிர் பெயர் (விருப்பம்)', choosePhoto: '📷 படம் எடுக்க அல்லது தேர்வு செய்ய', analyse: 'ஆய்வு செய்', working: 'காத்திருக்கவும்…',
    notPlant: 'இது பயிர் போல் தெரியவில்லை. இலை அல்லது பயிரை படம் எடுக்கவும்.', badPhoto: 'படம் தெளிவாக இல்லை. அருகில் சென்று மீண்டும் எடுக்கவும்.',
    healthy: 'ஆரோக்கியமாக உள்ளது', conf_high: 'அதிக உறுதி', conf_medium: 'நடுத்தர உறுதி', conf_low: 'குறைந்த உறுதி',
    symptoms: 'காணப்பட்ட அறிகுறிகள்', actions: 'இப்போது செய்ய வேண்டியவை', prevention: 'தடுப்பு முறைகள்',
    disclaimer: 'இது AI கணிப்பு; தவறாக இருக்கலாம். மருந்து தெளிக்கும் முன் வேளாண் அலுவலரிடம் உறுதி செய்யவும்.',
    recent: 'சமீபத்திய ஆய்வுகள்', clear: 'அழி',
    fertTitle: 'உரக் கணக்கீடு', crop: 'பயிர்', area: 'நிலப்பரப்பு (ஏக்கர்)', calculate: 'கணக்கிடு',
    fertiliser: 'உரம்', quantity: 'மொத்தம் (கிலோ)', urea: 'யூரியா', dap: 'டி.ஏ.பி', mop: 'பொட்டாஷ்',
    splitRice: 'டி.ஏ.பி முழுவதும் அடியுரமாக இடவும். யூரியா, பொட்டாஷை 4 பாகங்களாக: அடியுரம், தூர் கட்டும் பருவம், கதிர் உருவாகும் பருவம், கதிர் வெளிவரும் பருவம். டி.ஏ.பி-யில் தழைச்சத்து உள்ளதால் முதல் யூரியா அளவை குறைக்கவும்.',
    splitGeneral: 'பயிர் பருவத்திற்கேற்ப பிரித்து இடவும். சரியான காலத்தை வேளாண் அலுவலரிடம் கேட்கவும்.',
    soil: 'இவை தமிழ்நாட்டிற்கான பொது அளவுகள் (TNAU). மண் பரிசோதனை செய்தால் துல்லியமான அளவு கிடைக்கும்.',
    askTitle: 'விவசாயக் கேள்வி கேளுங்கள்', ask: 'கேள்', aiNote: 'AI பதில். முக்கிய முடிவுகளை நிபுணரிடம் உறுதி செய்யவும்.',
    weatherTitle: 'வானிலை மற்றும் பாசனம்', town: 'ஊர் பெயர் (ஆங்கிலத்தில்)', search: 'தேடு', myLocation: 'என் இடம்', noPlace: 'இடம் கிடைக்கவில்லை. அருகிலுள்ள ஊரை முயற்சிக்கவும்.',
    now: 'இப்போது', humidity: 'ஈரப்பதம்', wind: 'காற்று', day: 'நாள்', temp: 'வெப்பம் °C', rain: 'மழை மிமீ', chance: 'வாய்ப்பு',
    skip_irrigation: 'அடுத்த 2 நாட்களில் மழை எதிர்பார்ப்பு. பாசனத்தை நிறுத்தவும்.', hot_irrigate: 'வெப்பமான வறண்ட நிலை. காலை அல்லது மாலையில் பாசனம் செய்யவும்.',
    check_soil: 'பாசனத்திற்கு முன் மண் ஈரத்தை பார்க்கவும்.', no_spray: 'இப்போது மருந்து தெளிக்க வேண்டாம்: மழை அல்லது காற்று பாதிக்கும்.', spray_ok: 'மழை வாய்ப்பும் காற்றும் குறைவு. தெளிக்க ஏற்ற நிலை.',
    fungal_risk: 'ஈரப்பதம் அதிகம். பூஞ்சை நோயை கவனிக்கவும்.', heavy_rain: 'கனமழை எதிர்பார்ப்பு. வடிகால்களை சுத்தம் செய்யவும்.',
    weatherSource: 'ஆதாரம்: Open-Meteo. புதுப்பித்தது', priceTitle: 'சந்தை விலை', state: 'மாநிலம்', commodity: 'பொருள்', showPrices: 'விலை காட்டு',
    market: 'சந்தை', modal: 'பொது ₹', range: 'வரம்பு ₹', date: 'தேதி', noPrices: 'இன்று விலை பதிவு இல்லை. வேறு பொருள் அல்லது மாநிலத்தை முயற்சிக்கவும்.',
    perQuintal: 'ஒரு குவிண்டால் (100 கிலோ) விலை ரூபாயில். ஆதாரம்: Agmarknet, data.gov.in. ஒவ்வொரு வரியின் தேதியையும் பார்க்கவும்.',
    e_no_ai_key: 'AI அமைக்கப்படவில்லை. .env கோப்பில் GROQ_API_KEY சேர்க்கவும்.', e_no_price_key: 'விலை சேவை அமைக்கப்படவில்லை. .env கோப்பில் DATA_GOV_API_KEY சேர்க்கவும்.',
    e_network: 'இணைக்க முடியவில்லை. இணையத்தை சரிபார்க்கவும்.', e_quota: 'இலவச வரம்பு முடிந்தது. பிறகு முயற்சிக்கவும்.', e_bad_key: 'சேவை ஏற்கவில்லை. API key-ஐ சரிபார்க்கவும்.',
    e_slow_down: 'ஒரு நிமிடம் காத்திருக்கவும்.', e_bad_image: 'படத்தை படிக்க முடியவில்லை.', e_location: 'இட அனுமதி இல்லை. ஊர் பெயரால் தேடவும்.', e_other: 'பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.'
  }
};
if (typeof module !== 'undefined') module.exports = { CROPS, TEXT };
