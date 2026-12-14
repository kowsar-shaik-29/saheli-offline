import { LanguageCode } from '../../types';
import { calculateTrimester } from './pregnancyCalculations';

export interface WeeklyPregnancyInfo {
  weekNumber: number;
  trimester: 1 | 2 | 3;
  isPlaceholderContent: true;
  title: string;
  educationalOverview: string;
  generalBodyChanges: string;
  generalPregnancyInfo: string;
  questionsForClinician: string[];
}

interface StageTranslation {
  stageLabel: string;
  overviewBase: string;
  bodyChangesBase: string;
  pregnancyInfoBase: string;
  questions: string[];
}

interface StageTemplate {
  startWeek: number;
  endWeek: number;
  stageLabel: string;
  overviewBase: string;
  bodyChangesBase: string;
  pregnancyInfoBase: string;
  questions: string[];
  translations: Partial<Record<LanguageCode, StageTranslation>>;
}

const WEEK_LABEL: Record<LanguageCode, string> = {
  en: 'Week',
  hi: 'सप्ताह',
  kn: 'ವಾರ',
};

const STAGE_TEMPLATES: StageTemplate[] = [
  {
    startWeek: 1,
    endWeek: 6,
    stageLabel: 'Early Cycle & Initial Planning',
    overviewBase:
      'Placeholder educational note: Early weeks are commonly counted from the first day of the last menstrual period (LMP) to establish an estimated timeline.',
    bodyChangesBase:
      'Placeholder note: Some people notice mild fatigue, breast tenderness, or subtle shifts in daily energy and appetite during early weeks.',
    pregnancyInfoBase:
      'General wellness focus: Keep a simple notebook of your LMP date, hydration habits, and questions for your first routine clinic visit.',
    questions: [
      'When should I schedule my first routine antenatal check-in?',
      'Which daily wellness habits or rest routines are best for me right now?',
      'How can I confirm my estimated timeline during an upcoming clinic visit?',
    ],
    translations: {
      hi: {
        stageLabel: 'प्रारंभिक चक्र और शुरुआती योजना',
        overviewBase:
          'प्लेसहोल्डर शैक्षिक टिप्पणी: शुरुआती सप्ताह आमतौर पर अंतिम मासिक धर्म (LMP) के पहले दिन से गिने जाते हैं ताकि अनुमानित समयरेखा तय हो सके।',
        bodyChangesBase:
          'प्लेसहोल्डर टिप्पणी: शुरुआती सप्ताहों में कुछ लोगों को हल्की थकान, स्तन में कोमलता या दैनिक ऊर्जा और भूख में हल्के बदलाव महसूस हो सकते हैं।',
        pregnancyInfoBase:
          'सामान्य स्वास्थ्य फोकस: अपनी LMP तिथि, जल सेवन की आदतें और पहली नियमित क्लिनिक मुलाक़ात के प्रश्न एक साधारण नोटबुक में लिखें।',
        questions: [
          'मुझे अपनी पहली नियमित प्रसवपूर्व जांच कब निर्धारित करनी चाहिए?',
          'अभी मेरे लिए कौन सी दैनिक स्वास्थ्य आदतें या आराम की दिनचर्या सबसे अच्छी हैं?',
          'आगामी क्लिनिक मुलाक़ात में मैं अपनी अनुमानित समयरेखा की पुष्टि कैसे कर सकती हूँ?',
        ],
      },
      kn: {
        stageLabel: 'ಆರಂಭಿಕ ಚಕ್ರ ಮತ್ತು ಪ್ರಾಥಮಿಕ ಯೋಜನೆ',
        overviewBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಶೈಕ್ಷಣಿಕ ಟಿಪ್ಪಣಿ: ಆರಂಭಿಕ ವಾರಗಳನ್ನು ಸಾಮಾನ್ಯವಾಗಿ ಕೊನೆಯ ಮಾಸಿಕ (LMP) ಮೊದಲ ದಿನದಿಂದ ಎಣಿಸಿ ಅಂದಾಜು ಸಮಯರೇಖೆಯನ್ನು ನಿರ್ಧರಿಸಲಾಗುತ್ತದೆ.',
        bodyChangesBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಟಿಪ್ಪಣಿ: ಆರಂಭಿಕ ವಾರಗಳಲ್ಲಿ ಕೆಲವರಿಗೆ ಸೌಮ್ಯ ಆಯಾಸ, ಸ್ತನ ಸೂಕ್ಷ್ಮತೆ ಅಥವಾ ದೈನಂದಿನ ಶಕ್ತಿ ಮತ್ತು ಹಸಿವಿನಲ್ಲಿ ಸೂಕ್ಷ್ಮ ಬದಲಾವಣೆಗಳು ಕಂಡುಬರಬಹುದು.',
        pregnancyInfoBase:
          'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಗಮನ: ನಿಮ್ಮ LMP ದಿನಾಂಕ, ನೀರಿನ ಸೇವನೆಯ ಅಭ್ಯಾಸಗಳು ಮತ್ತು ಮೊದಲ ನಿಯಮಿತ ಕ್ಲಿನಿಕ್ ಭೇಟಿಗೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಸರಳ ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ಬರೆಯಿಡಿ.',
        questions: [
          'ನನ್ನ ಮೊದಲ ನಿಯಮಿತ ಪ್ರಸವಪೂರ್ವ ತಪಾಸಣೆಯನ್ನು ಯಾವಾಗ ನಿಗದಿಪಡಿಸಬೇಕು?',
          'ಈಗ ನನಗೆ ಯಾವ ದೈನಂದಿನ ಆರೋಗ್ಯ ಅಭ್ಯಾಸಗಳು ಅಥವಾ ವಿಶ್ರಾಂತಿ ದಿನಚರಿ ಸೂಕ್ತ?',
          'ಮುಂಬರುವ ಕ್ಲಿನಿಕ್ ಭೇಟಿಯಲ್ಲಿ ನನ್ನ ಅಂದಾಜು ಸಮಯರೇಖೆಯನ್ನು ಹೇಗೆ ದೃಢೀಕರಿಸಬಹುದು?',
        ],
      },
    },
  },
  {
    startWeek: 7,
    endWeek: 13,
    stageLabel: 'First Trimester Routine Care',
    overviewBase:
      'Placeholder educational note: During the later half of the first trimester, families often organize routine antenatal appointments and personal comfort notes.',
    bodyChangesBase:
      'Placeholder note: Everyday experiences may include morning or evening nausea, changing food preferences, or needing extra daytime rest.',
    pregnancyInfoBase:
      'General wellness focus: Small, regular sips of water and calm rest breaks can be logged locally to spot personal patterns.',
    questions: [
      'What routine screening or wellness check-ins are planned in the first trimester?',
      'What gentle daily hydration and meal pacing tips suit my routine?',
      'Which warning signs should prompt an earlier call to the clinic?',
    ],
    translations: {
      hi: {
        stageLabel: 'पहली तिमाही की नियमित देखभाल',
        overviewBase:
          'प्लेसहोल्डर शैक्षिक टिप्पणी: पहली तिमाही के उत्तरार्ध में परिवार अक्सर नियमित प्रसवपूर्व अपॉइंटमेंट और व्यक्तिगत आराम संबंधी टिप्पणियाँ व्यवस्थित करते हैं।',
        bodyChangesBase:
          'प्लेसहोल्डर टिप्पणी: रोज़मर्रा के अनुभवों में सुबह या शाम की मतली, भोजन की पसंद में बदलाव या दिन में अतिरिक्त आराम की आवश्यकता शामिल हो सकती है।',
        pregnancyInfoBase:
          'सामान्य स्वास्थ्य फोकस: पानी की छोटी-छोटी नियमित घूँटें और शांत आराम के अंतराल स्थानीय रूप से दर्ज करके अपने व्यक्तिगत पैटर्न पहचान सकती हैं।',
        questions: [
          'पहली तिमाही में कौन सी नियमित जाँच या स्वास्थ्य चेक-इन नियोजित हैं?',
          'मेरी दिनचर्या के लिए कौन से सौम्य दैनिक जल सेवन और भोजन के समय के सुझाव उपयुक्त हैं?',
          'कौन से चेतावनी संकेत मिलने पर क्लिनिक को पहले फ़ोन करना चाहिए?',
        ],
      },
      kn: {
        stageLabel: 'ಮೊದಲ ತ್ರೈಮಾಸಿಕದ ನಿಯಮಿತ ಆರೈಕೆ',
        overviewBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಶೈಕ್ಷಣಿಕ ಟಿಪ್ಪಣಿ: ಮೊದಲ ತ್ರೈಮಾಸಿಕದ ಉತ್ತರಾರ್ಧದಲ್ಲಿ ಕುಟುಂಬಗಳು ಸಾಮಾನ್ಯವಾಗಿ ನಿಯಮಿತ ಪ್ರಸವಪೂರ್ವ ಭೇಟಿಗಳು ಮತ್ತು ವೈಯಕ್ತಿಕ ಆರಾಮ ಟಿಪ್ಪಣಿಗಳನ್ನು ವ್ಯವಸ್ಥಿತಗೊಳಿಸುತ್ತವೆ.',
        bodyChangesBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಟಿಪ್ಪಣಿ: ದೈನಂದಿನ ಅನುಭವಗಳಲ್ಲಿ ಬೆಳಗಿನ ಅಥವಾ ಸಂಜೆಯ ವಾಕರಿಕೆ, ಆಹಾರ ಆಯ್ಕೆಗಳಲ್ಲಿ ಬದಲಾವಣೆ ಅಥವಾ ಹಗಲಿನಲ್ಲಿ ಹೆಚ್ಚುವರಿ ವಿಶ್ರಾಂತಿಯ ಅಗತ್ಯ ಸೇರಿರಬಹುದು.',
        pregnancyInfoBase:
          'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಗಮನ: ಸ್ವಲ್ಪ ಸ್ವಲ್ಪ ನಿಯಮಿತ ನೀರು ಕುಡಿಯುವುದು ಮತ್ತು ಶಾಂತ ವಿರಾಮಗಳನ್ನು ಸ್ಥಳೀಯವಾಗಿ ದಾಖಲಿಸಿ ನಿಮ್ಮ ಸ್ವಂತ ಮಾದರಿಗಳನ್ನು ಗುರುತಿಸಬಹುದು.',
        questions: [
          'ಮೊದಲ ತ್ರೈಮಾಸಿಕದಲ್ಲಿ ಯಾವ ನಿಯಮಿತ ತಪಾಸಣೆ ಅಥವಾ ಆರೋಗ್ಯ ಚೆಕ್-ಇನ್‌ಗಳು ಯೋಜಿತವಾಗಿವೆ?',
          'ನನ್ನ ದಿನಚರಿಗೆ ಯಾವ ಸೌಮ್ಯ ದೈನಂದಿನ ನೀರಿನ ಸೇವನೆ ಮತ್ತು ಊಟದ ಸಮಯದ ಸಲಹೆಗಳು ಸೂಕ್ತ?',
          'ಯಾವ ಎಚ್ಚರಿಕೆ ಸಂಕೇತಗಳಿದ್ದಾಗ ಕ್ಲಿನಿಕ್‌ಗೆ ಬೇಗ ಕರೆ ಮಾಡಬೇಕು?',
        ],
      },
    },
  },
  {
    startWeek: 14,
    endWeek: 20,
    stageLabel: 'Early Second Trimester',
    overviewBase:
      'Placeholder educational note: Entering the second trimester (weeks 14–27) often brings a steadier rhythm for routine check-ins and personal wellness tracking.',
    bodyChangesBase:
      'Placeholder note: Many people notice gradual posture shifts, gentle abdominal stretching, or more predictable daytime energy.',
    pregnancyInfoBase:
      'General wellness focus: Comfortable footwear, supportive seating, and consistent water tracking help support daily comfort.',
    questions: [
      'What routine second-trimester check-ins should I plan on my calendar?',
      'Are there gentle everyday posture or movement habits recommended for me?',
      'How should I keep track of personal comfort notes between visits?',
    ],
    translations: {
      hi: {
        stageLabel: 'दूसरी तिमाही का प्रारंभ',
        overviewBase:
          'प्लेसहोल्डर शैक्षिक टिप्पणी: दूसरी तिमाही (सप्ताह 14–27) में प्रवेश अक्सर नियमित जांच और व्यक्तिगत स्वास्थ्य ट्रैकिंग के लिए अधिक स्थिर लय लाता है।',
        bodyChangesBase:
          'प्लेसहोल्डर टिप्पणी: कई लोगों को धीरे-धीरे मुद्रा में बदलाव, हल्का पेट खिंचाव या दिन की ऊर्जा अधिक पूर्वानुमेय महसूस होती है।',
        pregnancyInfoBase:
          'सामान्य स्वास्थ्य फोकस: आरामदायक जूते, सहारा देने वाली सीट और नियमित जल ट्रैकिंग दैनिक आराम में मदद करते हैं।',
        questions: [
          'मुझे अपने कैलेंडर में दूसरी तिमाही की कौन सी नियमित जांच नियोजित करनी चाहिए?',
          'क्या मेरे लिए कुछ सौम्य दैनिक मुद्रा या गतिविधि की आदतें सुझाई जाती हैं?',
          'मुलाक़ातों के बीच व्यक्तिगत आराम संबंधी टिप्पणियाँ मैं कैसे दर्ज रखूँ?',
        ],
      },
      kn: {
        stageLabel: 'ಎರಡನೇ ತ್ರೈಮಾಸಿಕದ ಆರಂಭ',
        overviewBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಶೈಕ್ಷಣಿಕ ಟಿಪ್ಪಣಿ: ಎರಡನೇ ತ್ರೈಮಾಸಿಕಕ್ಕೆ (ವಾರ 14–27) ಪ್ರವೇಶಿಸುವುದು ಸಾಮಾನ್ಯವಾಗಿ ನಿಯಮಿತ ತಪಾಸಣೆ ಮತ್ತು ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ಟ್ರ್ಯಾಕಿಂಗ್‌ಗೆ ಹೆಚ್ಚು ಸ್ಥಿರ ಲಯವನ್ನು ತರುತ್ತದೆ.',
        bodyChangesBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಟಿಪ್ಪಣಿ: ಅನೇಕರಿಗೆ ಕ್ರಮೇಣ ಭಂಗಿ ಬದಲಾವಣೆ, ಸೌಮ್ಯ ಹೊಟ್ಟೆ ಎಳೆತ ಅಥವಾ ಹಗಲಿನ ಶಕ್ತಿ ಹೆಚ್ಚು ಊಹಿಸಬಹುದಾದಂತೆ ಅನಿಸುತ್ತದೆ.',
        pregnancyInfoBase:
          'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಗಮನ: ಆರಾಮದಾಯಕ ಪಾದರಕ್ಷೆ, ಆಧಾರ ನೀಡುವ ಆಸನ ಮತ್ತು ನಿಯಮಿತ ನೀರಿನ ಟ್ರ್ಯಾಕಿಂಗ್ ದೈನಂದಿನ ಆರಾಮಕ್ಕೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
        questions: [
          'ನನ್ನ ಕ್ಯಾಲೆಂಡರ್‌ನಲ್ಲಿ ಎರಡನೇ ತ್ರೈಮಾಸಿಕದ ಯಾವ ನಿಯಮಿತ ತಪಾಸಣೆಗಳನ್ನು ಯೋಜಿಸಬೇಕು?',
          'ನನಗೆ ಯಾವ ಸೌಮ್ಯ ದೈನಂದಿನ ಭಂಗಿ ಅಥವಾ ಚಲನೆಯ ಅಭ್ಯಾಸಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ?',
          'ಭೇಟಿಗಳ ನಡುವೆ ವೈಯಕ್ತಿಕ ಆರಾಮ ಟಿಪ್ಪಣಿಗಳನ್ನು ಹೇಗೆ ದಾಖಲಿಸಿಡಬೇಕು?',
        ],
      },
    },
  },
  {
    startWeek: 21,
    endWeek: 27,
    stageLabel: 'Mid-to-Late Second Trimester',
    overviewBase:
      'Placeholder educational note: These weeks focus on steady mid-pregnancy routines, updating personal emergency contacts, and keeping clinic visit notes organized.',
    bodyChangesBase:
      'Placeholder note: Common everyday experiences may include mild lower-back tiredness, leg heaviness after standing, or changing sleep positions.',
    pregnancyInfoBase:
      'General wellness focus: Resting on your side with supportive pillows and logging evening hydration can make daily routines easier.',
    questions: [
      'What routine mid-pregnancy assessments are upcoming in my care schedule?',
      'What signs of tiredness or discomfort should I mention at my next visit?',
      'Who should be listed as my primary clinic and family emergency contacts?',
    ],
    translations: {
      hi: {
        stageLabel: 'दूसरी तिमाही का मध्य-उत्तरार्ध',
        overviewBase:
          'प्लेसहोल्डर शैक्षिक टिप्पणी: ये सप्ताह स्थिर मध्य-गर्भावस्था दिनचर्या, व्यक्तिगत आपातकालीन संपर्क अपडेट करने और क्लिनिक मुलाक़ातों की टिप्पणियाँ व्यवस्थित रखने पर केंद्रित हैं।',
        bodyChangesBase:
          'प्लेसहोल्डर टिप्पणी: आम अनुभवों में हल्की कमर थकान, खड़े रहने के बाद पैरों में भारीपन या सोने की मुद्रा में बदलाव शामिल हो सकते हैं।',
        pregnancyInfoBase:
          'सामान्य स्वास्थ्य फोकस: सहारा देने वाले तकियों के साथ करवट लेकर आराम करना और शाम का जल सेवन दर्ज करना दैनिक दिनचर्या आसान बना सकता है।',
        questions: [
          'मेरी देखभाल योजना में मध्य-गर्भावस्था की कौन सी नियमित जाँच आगे हैं?',
          'थकान या असुविधा के किन संकेतों का उल्लेख मुझे अगली मुलाक़ात में करना चाहिए?',
          'मेरे प्राथमिक क्लिनिक और परिवार के आपातकालीन संपर्क किन्हें दर्ज किया जाना चाहिए?',
        ],
      },
      kn: {
        stageLabel: 'ಎರಡನೇ ತ್ರೈಮಾಸಿಕದ ಮಧ್ಯದಿಂದ ಉತ್ತರಾರ್ಧ',
        overviewBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಶೈಕ್ಷಣಿಕ ಟಿಪ್ಪಣಿ: ಈ ವಾರಗಳು ಸ್ಥಿರ ಮಧ್ಯ-ಗರ್ಭಧಾರಣಾ ದಿನಚರಿ, ವೈಯಕ್ತಿಕ ತುರ್ತು ಸಂಪರ್ಕಗಳ ನವೀಕರಣ ಮತ್ತು ಕ್ಲಿನಿಕ್ ಭೇಟಿ ಟಿಪ್ಪಣಿಗಳನ್ನು ವ್ಯವಸ್ಥಿತವಾಗಿ ಇಡುವುದರ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸುತ್ತವೆ.',
        bodyChangesBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಟಿಪ್ಪಣಿ: ಸಾಮಾನ್ಯ ಅನುಭವಗಳಲ್ಲಿ ಸೌಮ್ಯ ಬೆನ್ನು ಆಯಾಸ, ನಿಂತ ನಂತರ ಕಾಲುಗಳ ಭಾರ ಅಥವಾ ನಿದ್ರೆಯ ಭಂಗಿ ಬದಲಾವಣೆ ಸೇರಿರಬಹುದು.',
        pregnancyInfoBase:
          'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಗಮನ: ಆಧಾರ ನೀಡುವ ದಿಂಬುಗಳೊಂದಿಗೆ ಪಕ್ಕಕ್ಕೆ ಮಲಗಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯುವುದು ಮತ್ತು ಸಂಜೆಯ ನೀರಿನ ಸೇವನೆಯನ್ನು ದಾಖಲಿಸುವುದು ದೈನಂದಿನ ದಿನಚರಿಯನ್ನು ಸುಲಭಗೊಳಿಸಬಹುದು.',
        questions: [
          'ನನ್ನ ಆರೈಕೆ ವೇಳಾಪಟ್ಟಿಯಲ್ಲಿ ಮಧ್ಯ-ಗರ್ಭಧಾರಣೆಯ ಯಾವ ನಿಯಮಿತ ಮೌಲ್ಯಮಾಪನಗಳು ಮುಂದಿವೆ?',
          'ಆಯಾಸ ಅಥವಾ ಅಸ್ವಸ್ಥತೆಯ ಯಾವ ಸಂಕೇತಗಳನ್ನು ಮುಂದಿನ ಭೇಟಿಯಲ್ಲಿ ತಿಳಿಸಬೇಕು?',
          'ನನ್ನ ಪ್ರಾಥಮಿಕ ಕ್ಲಿನಿಕ್ ಮತ್ತು ಕುಟುಂಬದ ತುರ್ತು ಸಂಪರ್ಕಗಳಾಗಿ ಯಾರನ್ನು ದಾಖಲಿಸಬೇಕು?',
        ],
      },
    },
  },
  {
    startWeek: 28,
    endWeek: 34,
    stageLabel: 'Early Third Trimester',
    overviewBase:
      'Placeholder educational note: Starting at week 28, the third trimester brings closer clinic check-ins and practical preparation for the weeks ahead.',
    bodyChangesBase:
      'Placeholder note: Carrying extra weight may lead to slower walking pace, mild ankle puffiness at day’s end, or lighter sleep.',
    pregnancyInfoBase:
      'General wellness focus: Review your emergency contact details, clinic travel plan, and personal comfort checklist.',
    questions: [
      'How often are routine third-trimester visits scheduled from this week onward?',
      'What practical items should I begin organizing for my clinic or hospital bag?',
      'What specific signs should prompt an immediate clinic visit?',
    ],
    translations: {
      hi: {
        stageLabel: 'तीसरी तिमाही का प्रारंभ',
        overviewBase:
          'प्लेसहोल्डर शैक्षिक टिप्पणी: सप्ताह 28 से तीसरी तिमाही में क्लिनिक जांच अधिक निकट आती हैं और आने वाले सप्ताहों की व्यावहारिक तैयारी शुरू होती है।',
        bodyChangesBase:
          'प्लेसहोल्डर टिप्पणी: अतिरिक्त वजन उठाने से चलने की गति धीमी, दिन के अंत में टखनों में हल्की सूजन या हल्की नींद हो सकती है।',
        pregnancyInfoBase:
          'सामान्य स्वास्थ्य फोकस: अपने आपातकालीन संपर्क विवरण, क्लिनिक जाने की योजना और व्यक्तिगत आराम चेकलिस्ट की समीक्षा करें।',
        questions: [
          'इस सप्ताह से तीसरी तिमाही की नियमित मुलाक़ातें कितनी बार निर्धारित होती हैं?',
          'क्लिनिक या अस्पताल के बैग के लिए मुझे कौन सी व्यावहारिक चीज़ें जुटानी शुरू करनी चाहिए?',
          'कौन से विशेष संकेत तुरंत क्लिनिक जाने का कारण बनने चाहिए?',
        ],
      },
      kn: {
        stageLabel: 'ಮೂರನೇ ತ್ರೈಮಾಸಿಕದ ಆರಂಭ',
        overviewBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಶೈಕ್ಷಣಿಕ ಟಿಪ್ಪಣಿ: ವಾರ 28 ರಿಂದ ಮೂರನೇ ತ್ರೈಮಾಸಿಕದಲ್ಲಿ ಕ್ಲಿನಿಕ್ ತಪಾಸಣೆಗಳು ಹತ್ತಿರವಾಗುತ್ತವೆ ಮತ್ತು ಮುಂಬರುವ ವಾರಗಳ ಪ್ರಾಯೋಗಿಕ ತಯಾರಿ ಆರಂಭವಾಗುತ್ತದೆ.',
        bodyChangesBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಟಿಪ್ಪಣಿ: ಹೆಚ್ಚುವರಿ ತೂಕ ಹೊತ್ತುಕೊಳ್ಳುವುದರಿಂದ ನಡಿಗೆ ನಿಧಾನವಾಗುವುದು, ದಿನದ ಕೊನೆಯಲ್ಲಿ ಕಣಕಾಲಿನ ಸೌಮ್ಯ ಊತ ಅಥವಾ ಹಗುರ ನಿದ್ರೆ ಕಂಡುಬರಬಹುದು.',
        pregnancyInfoBase:
          'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಗಮನ: ನಿಮ್ಮ ತುರ್ತು ಸಂಪರ್ಕ ವಿವರಗಳು, ಕ್ಲಿನಿಕ್ ಪ್ರಯಾಣ ಯೋಜನೆ ಮತ್ತು ವೈಯಕ್ತಿಕ ಆರಾಮ ಪರಿಶೀಲನಾ ಪಟ್ಟಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
        questions: [
          'ಈ ವಾರದಿಂದ ಮೂರನೇ ತ್ರೈಮಾಸಿಕದ ನಿಯಮಿತ ಭೇಟಿಗಳು ಎಷ್ಟು ಬಾರಿ ನಿಗದಿಯಾಗುತ್ತವೆ?',
          'ಕ್ಲಿನಿಕ್ ಅಥವಾ ಆಸ್ಪತ್ರೆ ಚೀಲಕ್ಕಾಗಿ ಯಾವ ಪ್ರಾಯೋಗಿಕ ವಸ್ತುಗಳನ್ನು ಸಂಗ್ರಹಿಸಲು ಪ್ರಾರಂಭಿಸಬೇಕು?',
          'ಯಾವ ನಿರ್ದಿಷ್ಟ ಸಂಕೇತಗಳಿದ್ದಾಗ ತಕ್ಷಣ ಕ್ಲಿನಿಕ್ ಭೇಟಿ ಮಾಡಬೇಕು?',
        ],
      },
    },
  },
  {
    startWeek: 35,
    endWeek: 40,
    stageLabel: 'Late Third Trimester Preparation',
    overviewBase:
      'Placeholder educational note: Final weeks focus on calm readiness, reviewing local clinic transport plans, and keeping personal wellness notes handy.',
    bodyChangesBase:
      'Placeholder note: Frequent rest breaks, pelvic pressure, and shorter naps are commonly noted during late-pregnancy weeks.',
    pregnancyInfoBase:
      'General wellness focus: Keep your saved pregnancy profile, blood group note, and emergency phone numbers easy to reach.',
    questions: [
      'What is the step-by-step plan when labor signs begin?',
      'Which clinic phone number should we call first day or night?',
      'What should we bring along with our personal health notes?',
    ],
    translations: {
      hi: {
        stageLabel: 'तीसरी तिमाही की अंतिम तैयारी',
        overviewBase:
          'प्लेसहोल्डर शैक्षिक टिप्पणी: अंतिम सप्ताह शांत तैयारी, स्थानीय क्लिनिक परिवहन योजना की समीक्षा और व्यक्तिगत स्वास्थ्य नोट्स पास रखने पर केंद्रित हैं।',
        bodyChangesBase:
          'प्लेसहोल्डर टिप्पणी: गर्भावस्था के अंतिम सप्ताहों में बार-बार आराम, पेल्विक दबाव और छोटी झपकियाँ आम तौर पर दर्ज की जाती हैं।',
        pregnancyInfoBase:
          'सामान्य स्वास्थ्य फोकस: अपनी सहेजी गई गर्भावस्था प्रोफ़ाइल, रक्त समूह नोट और आपातकालीन फ़ोन नंबर आसानी से उपलब्ध रखें।',
        questions: [
          'प्रसव के संकेत शुरू होने पर चरण-दर-चरण योजना क्या है?',
          'दिन हो या रात, हमें सबसे पहले किस क्लिनिक नंबर पर फ़ोन करना चाहिए?',
          'अपने व्यक्तिगत स्वास्थ्य नोट्स के साथ हमें क्या साथ लाना चाहिए?',
        ],
      },
      kn: {
        stageLabel: 'ಮೂರನೇ ತ್ರೈಮಾಸಿಕದ ಅಂತಿಮ ತಯಾರಿ',
        overviewBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಶೈಕ್ಷಣಿಕ ಟಿಪ್ಪಣಿ: ಅಂತಿಮ ವಾರಗಳು ಶಾಂತ ಸಿದ್ಧತೆ, ಸ್ಥಳೀಯ ಕ್ಲಿನಿಕ್ ಸಾರಿಗೆ ಯೋಜನೆಯ ಪರಿಶೀಲನೆ ಮತ್ತು ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ಟಿಪ್ಪಣಿಗಳನ್ನು ಹತ್ತಿರವಿಡುವುದರ ಮೇಲೆ ಕೇಂದ್ರೀಕರಿಸುತ್ತವೆ.',
        bodyChangesBase:
          'ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್ ಟಿಪ್ಪಣಿ: ಗರ್ಭಧಾರಣೆಯ ಅಂತಿಮ ವಾರಗಳಲ್ಲಿ ಪದೇ ಪದೇ ವಿರಾಮ, ಸೊಂಟದ ಒತ್ತಡ ಮತ್ತು ಚಿಕ್ಕ ನಿದ್ರೆಗಳು ಸಾಮಾನ್ಯವಾಗಿ ದಾಖಲಾಗುತ್ತವೆ.',
        pregnancyInfoBase:
          'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಗಮನ: ನಿಮ್ಮ ಉಳಿಸಿದ ಗರ್ಭಧಾರಣಾ ಪ್ರೊಫೈಲ್, ರಕ್ತ ಗುಂಪಿನ ಟಿಪ್ಪಣಿ ಮತ್ತು ತುರ್ತು ದೂರವಾಣಿ ಸಂಖ್ಯೆಗಳನ್ನು ಸುಲಭವಾಗಿ ತಲುಪುವಂತೆ ಇರಿಸಿ.',
        questions: [
          'ಹೆರಿಗೆಯ ಸಂಕೇತಗಳು ಪ್ರಾರಂಭವಾದಾಗ ಹಂತ ಹಂತದ ಯೋಜನೆ ಏನು?',
          'ಹಗಲು ಅಥವಾ ರಾತ್ರಿ ನಾವು ಮೊದಲು ಯಾವ ಕ್ಲಿನಿಕ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಬೇಕು?',
          'ನಮ್ಮ ವೈಯಕ್ತಿಕ ಆರೋಗ್ಯ ಟಿಪ್ಪಣಿಗಳ ಜೊತೆಗೆ ಏನನ್ನು ತೆಗೆದುಕೊಂಡು ಬರಬೇಕು?',
        ],
      },
    },
  },
];

function buildWeekEntry(
  weekNumber: number,
  language: LanguageCode
): WeeklyPregnancyInfo {
  const template =
    STAGE_TEMPLATES.find(
      (stage) => weekNumber >= stage.startWeek && weekNumber <= stage.endWeek
    ) ?? STAGE_TEMPLATES[0];

  const translated = template.translations[language];
  const stageLabel = translated?.stageLabel ?? template.stageLabel;
  const overviewBase = translated?.overviewBase ?? template.overviewBase;
  const bodyChangesBase =
    translated?.bodyChangesBase ?? template.bodyChangesBase;
  const pregnancyInfoBase =
    translated?.pregnancyInfoBase ?? template.pregnancyInfoBase;
  const questions = translated?.questions ?? template.questions;
  const weekLabel = WEEK_LABEL[language] ?? WEEK_LABEL.en;

  return {
    weekNumber,
    trimester: calculateTrimester(weekNumber),
    isPlaceholderContent: true,
    title: `${weekLabel} ${weekNumber} • ${stageLabel}`,
    educationalOverview: `${weekLabel} ${weekNumber} (${stageLabel}): ${overviewBase}`,
    generalBodyChanges: bodyChangesBase,
    generalPregnancyInfo: pregnancyInfoBase,
    questionsForClinician: questions,
  };
}

/**
 * Structured offline placeholder educational reference for weeks 1–40.
 * Contains no invented fetal measurements, no diagnoses, and no medication advice.
 */
export const WEEKLY_PREGNANCY_CONTENT: WeeklyPregnancyInfo[] = Array.from(
  { length: 40 },
  (_, index) => buildWeekEntry(index + 1, 'en')
);

export function getWeeklyPregnancyInfo(
  weekNumber: number,
  language: LanguageCode = 'en'
): WeeklyPregnancyInfo {
  const clamped = Math.min(40, Math.max(1, Math.round(weekNumber)));
  if (language === 'en') {
    return WEEKLY_PREGNANCY_CONTENT[clamped - 1];
  }
  return buildWeekEntry(clamped, language);
}
