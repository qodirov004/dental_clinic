const numberToRussianWords = (n: number): string => {
    const units = ["", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять"];
    const teens = ["десять", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать"];
    const tens = ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"];
    const hundreds = ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"];

    if (n === 0) return "ноль";
    if (n < 0) return ""

    let result = "";

    if (n >= 100) {
        result += hundreds[Math.floor(n / 100)] + " ";
        n %= 100;
    }

    if (n >= 20) {
        result += tens[Math.floor(n / 10)] + " ";
        n %= 10;
        result += units[n];
    } else if (n >= 10) {
        result += teens[n - 10];
    } else {
        result += units[n];
    }

    return result.trim();
};

export const playRussianVoice = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    // If the text looks like "Номер 001, пожалуйста...", we extract the number 
    // and parse it to an integer to remove leading zeros.
    let processedText = text;
    const numberMatch = text.match(/Номер (\d+)/);
    if (numberMatch) {
        const rawNumber = numberMatch[1];
        const intNumber = parseInt(rawNumber, 10);
        const numberInWords = numberToRussianWords(intNumber);
        processedText = text.replace(`Номер ${rawNumber}`, `Номер ${numberInWords}`);
    }

    const msg = new SpeechSynthesisUtterance(processedText);

    // Attempt to find a good Russian voice
    const voices = window.speechSynthesis.getVoices();

    // Priority: Russian (ru-RU)
    const ruVoice = voices.find(v => v.lang.startsWith('ru'));

    if (ruVoice) {
        msg.voice = ruVoice;
        msg.lang = 'ru-RU';
    } else {
        msg.lang = 'ru-RU';
    }

    // Adjust parameters for a professional Russian voice sound
    msg.rate = 1.0;   // Normal rate
    msg.pitch = 1.0;  // Natural pitch
    msg.volume = 1.0;

    window.speechSynthesis.speak(msg);
};

export const initTTS = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.getVoices();
    }
};
