import { useTranslation } from '@/contexts/TranslationContext';
import { useState, useEffect } from 'react';

interface HomepageContent {
  tagline: string;
  subtitle: string;
  language: string;
}

interface TitleTaglineSequenceProps {
  initialContent?: HomepageContent | null;
  useThemeColors?: boolean;
}

// Predefined tagline options with translations (same as admin app)
const TAGLINE_OPTIONS = [
  {
    id: 'beyond-polls-beyond-words',
    english: 'Beyond Polls, Beyond Words',
    translations: {
      Spanish: 'Más Allá de las Encuestas, Más Allá de las Palabras',
      French: 'Au-delà des Sondages, Plus Que des Mots',
      German: 'Jenseits von Umfragen, Mehr Als Worte',
      Chinese: '超越投票，超越文字',
      Italian: 'Oltre i Sondaggi, Più Che Parole',
      Portuguese: 'Além das Enquetes, Mais Que Palavras',
      Russian: 'За Пределами Опросов, Больше Чем Слова',
      Japanese: '投票を超えて、言葉を超えて',
      Korean: '투표를 넘어서, 단어를 넘어서',
      Arabic: 'ما وراء الاستطلاعات، ما وراء الكلمات',
      Hindi: 'पोल से परे, शब्दों से परे',
      Pidgin: 'Beyond Polls, Beyond Words',
      Swahili: 'Zaidi ya Uchaguzi, Zaidi ya Maneno',
      Hebrew: 'מעבר לסקרים, מעבר למילים'
    }
  },
  {
    id: 'beyond-polls-more-than-words',
    english: 'Beyond Polls, More Than Words',
    translations: {
      Spanish: 'Más Que Palabras, Más Que Encuestas',
      French: 'Plus Que Des Mots, Plus Que Des Sondages',
      German: 'Mehr Als Worte, Mehr Als Umfragen',
      Chinese: '超越言语，超越投票',
      Italian: 'Più Che Parole, Più Che Sondaggi',
      Portuguese: 'Mais Que Palavras, Mais Que Enquetes',
      Russian: 'Больше Чем Слова, Больше Чем Опросы',
      Japanese: '言葉以上のもの、投票以上のもの',
      Korean: '단어 이상의 것, 투표 이상의 것',
      Arabic: 'بعد الاستطلاعات، أكثر مما هو عليه الكلمات',
      Hindi: 'पोल से परे, शब्दों से अधिक',
      Pidgin: 'Beyond Polls, More Than Words',
      Swahili: 'Zaidi Ya Maneno, Zaidi Ya Kura',
      Hebrew: 'מעבר לסקרים, יותר ממילים'
    }
  },
  {
    id: 'enhancing-community-impact',
    english: 'Enhancing Community Impact Through Data',
    translations: {
      Spanish: 'Mejorando el Impacto Comunitario a Través de Datos',
      French: 'Améliorer l\'Impact Communautaire Grâce aux Données',
      German: 'Verbesserung der Gemeinschaftsauswirkungen Durch Daten',
      Chinese: '通过数据增强社区影响力',
      Italian: 'Migliorare l\'Impatto della Comunità Attraverso i Dati',
      Portuguese: 'Melhorando o Impacto da Comunidade Através de Dados',
      Russian: 'Улучшение Влияния Сообщества Через Данные',
      Japanese: 'データを通じてコミュニティの影響力を向上',
      Korean: '데이터를 통한 커뮤니티 영향력 향상',
      Arabic: 'تعزيز تأثير المجتمع من خلال البيانات',
      Hindi: 'डेटा के माध्यम से समुदाय के प्रभाव को बढ़ाना',
      Pidgin: 'Enhancing Community Impact Through Data',
      Swahili: 'Kuboresha Athari ya Jamii Kupitia Data',
      Hebrew: 'שיפור השפעת הקהילה באמצעות נתונים'
    }
  }
];

const SUBTITLE_OPTIONS = [
  {
    id: 'transforming-insights-impact',
    english: 'Transforming insights into impact through real-time community engagement',
    translations: {
      Spanish: 'Transformando ideas en impacto a través del compromiso comunitario en tiempo real',
      French: 'Transformer les idées en impact grâce à l\'engagement communautaire en temps réel',
      German: 'Erkenntnisse durch Echtzeit-Gemeinschaftsengagement in Wirkung umwandeln',
      Chinese: '通过实时社区参与将洞察转化为影响',
      Italian: 'Trasformare le intuizioni in impatto attraverso l\'impegno comunitario in tempo reale',
      Portuguese: 'Transformando insights em impacto através do engajamento comunitário em tempo real',
      Russian: 'Превращение идей в влияние через взаимодействие с сообществом в реальном времени',
      Japanese: 'リアルタイムのコミュニティエンゲージメントを通じて洞察を影響に変える',
      Korean: '실시간 커뮤니티 참여를 통해 인사이트를 영향으로 전환',
      Arabic: 'تحويل الرؤى إلى تأثير من خلال المشاركة المجتمعية في الوقت الفعلي',
      Hindi: 'वास्तविक समय सामुदायिक सहभागिता के माध्यम से अंतर्दृष्टि को प्रभाव में बदलना',
      Pidgin: 'Transforming insights into impact through real-time community engagement',
      Swahili: 'Kubadilisha maarifa kuwa athari kupitia ushiriki wa jamii wa wakati halisi',
      Hebrew: 'הפיכת תובנות להשפעה באמצעות מעורבות קהילתית בזמן אמת'
    }
  },
  {
    id: 'empowering-communities-data',
    english: 'Empowering communities with data-driven insights and real-time engagement',
    translations: {
      Spanish: 'Empoderando comunidades con ideas basadas en datos y compromiso en tiempo real',
      French: 'Autonomiser les communautés avec des idées basées sur les données et l\'engagement en temps réel',
      German: 'Gemeinschaften mit datengestützten Erkenntnissen und Echtzeit-Engagement stärken',
      Chinese: '通过数据驱动的洞察和实时参与赋能社区',
      Italian: 'Potenziare le comunità con intuizioni basate sui dati e impegno in tempo reale',
      Portuguese: 'Capacitando comunidades com insights baseados em dados e engajamento em tempo real',
      Russian: 'Расширение возможностей сообществ с помощью данных и взаимодействия в реальном времени',
      Japanese: 'データ駆動の洞察とリアルタイムエンゲージメントでコミュニティを強化',
      Korean: '데이터 기반 인사이트와 실시간 참여로 커뮤니티에 힘을 실어주기',
      Arabic: 'تمكين المجتمعات برؤى مدفوعة بالبيانات والمشاركة في الوقت الفعلي',
      Hindi: 'डेटा-संचालित अंतर्दृष्टि और वास्तविक समय सहभागिता के साथ समुदायों को सशक्त बनाना',
      Pidgin: 'Empowering communities with data-driven insights and real-time engagement',
      Swahili: 'Kuwawezesha jamii kwa maarifa ya data na ushiriki wa wakati halisi',
      Hebrew: 'העצמת קהילות עם תובנות מבוססות נתונים ומעורבות בזמן אמת'
    }
  },
  {
    id: 'creating-engaging-polls',
    english: 'Create and participate in polls with real-time insights and location-based knowledge',
    translations: {
      Spanish: 'Crea y participa en encuestas con ideas en tiempo real y conocimiento basado en ubicación',
      French: 'Créer et participer à des sondages avec des idées en temps réel et des connaissances basées sur la localisation',
      German: 'Erstellen und teilnehmen an Umfragen mit Echtzeit-Einblicken und standortbasiertem Wissen',
      Chinese: '创建和参与具有实时洞察和基于位置的知识的投票',
      Italian: 'Crea e partecipa a sondaggi con intuizioni in tempo reale e conoscenze basate sulla posizione',
      Portuguese: 'Crie e participe de enquetes com insights em tempo real e conhecimento baseado em localização',
      Russian: 'Создавайте и участвуйте в опросах с идеями в реальном времени и знаниями на основе местоположения',
      Japanese: 'リアルタイムの洞察と位置ベースの知識で投票を作成・参加',
      Korean: '실시간 인사이트와 위치 기반 지식으로 투표 생성 및 참여',
      Arabic: 'إنشاء والمشاركة في الاستطلاعات مع رؤى في الوقت الفعلي ومعرفة قائمة على الموقع',
      Hindi: 'वास्तविक समय अंतर्दृष्टि और स्थान-आधारित ज्ञान के साथ पोल बनाएं और भाग लें',
      Pidgin: 'Create and participate in polls with real-time insights and location-based knowledge',
      Swahili: 'Unda na ushiriki katika uchaguzi na uchambuzi wa wakati halisi na maarifa ya mahali',
      Hebrew: 'צור והשתתף בסקרים עם תובנות בזמן אמת וידע מבוסס מיקום'
    }
  }
];

import { useTheme } from '@/contexts/ThemeContext';

export function TitleTaglineSequence({ initialContent, useThemeColors }: TitleTaglineSequenceProps) {
  const { colors } = useTheme();
  const { language } = useTranslation();
  const [displayContent, setDisplayContent] = useState<{
    tagline: string;
    subtitle: string;
  }>({
    tagline: initialContent?.tagline || 'Beyond Polls, More Than Words',
    subtitle: initialContent?.subtitle || 'Transforming insights into impact through real-time community engagement'
  });

  // Get the current admin-selected tagline and subtitle in the user's language
  useEffect(() => {
    const getCurrentContent = async () => {
      try {
        // Fetch current selections from system settings
        const response = await fetch('/api/public/settings');
        if (response.ok) {
          const settings = await response.json();
          const currentTaglineId = settings.current_tagline || 'beyond-polls-more-than-words';
          const currentSubtitleId = settings.current_subtitle || 'transforming-insights-impact';

          // Find the selected options
          const currentTaglineOption = TAGLINE_OPTIONS.find(option => option.id === currentTaglineId);
          const currentSubtitleOption = SUBTITLE_OPTIONS.find(option => option.id === currentSubtitleId);

          if (currentTaglineOption && currentSubtitleOption) {
            // Get translations for the current language
            const tagline = currentTaglineOption.translations[language as keyof typeof currentTaglineOption.translations] || currentTaglineOption.english;
            const subtitle = currentSubtitleOption.translations[language as keyof typeof currentSubtitleOption.translations] || currentSubtitleOption.english;

            setDisplayContent({ tagline, subtitle });
          }
        }
      } catch (error) {
        console.error('Failed to fetch current content:', error);
        // Keep the initial content as fallback
      }
    };

    getCurrentContent();
  }, [language, initialContent]);

  return (
    <div className="text-center space-y-4">
      <h1 className="text-5xl font-bold" style={useThemeColors ? { color: colors.text.primary } : undefined}>
        {displayContent.tagline}
      </h1>
      <p className={`text-xl${useThemeColors ? '' : ' text-gray-100'}`} style={useThemeColors ? { color: colors.text.secondary } : undefined}>
        {displayContent.subtitle}
      </p>
    </div>
  );
} 