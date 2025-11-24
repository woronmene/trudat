import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

// System setting keys
const CURRENT_TAGLINE_KEY = 'current_tagline';
const CURRENT_SUBTITLE_KEY = 'current_subtitle';

// Predefined tagline options with translations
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
      Hebrew: 'מעבר לסקרים, מעבר למילים',
      Pidgin: 'Beyond Polls, Beyond Words',
      Swahili: 'Zaidi ya Uchaguzi, Zaidi ya Maneno'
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
      Hebrew: 'מעבר לסקרים, יותר ממילים',
      Pidgin: 'Beyond Polls, More Than Words',
      Swahili: 'Zaidi Ya Maneno, Zaidi Ya Kura'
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
      Hebrew: 'שיפור השפעת הקהילה באמצעות נתונים',
      Pidgin: 'Enhancing Community Impact Through Data',
      Swahili: 'Kuboresha Athari ya Jamii Kupitia Data'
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
      Hebrew: 'הפיכת תובנות להשפעה באמצעות מעורבות קהילתית בזמן אמת',
      Pidgin: 'Transforming insights into impact through real-time community engagement',
      Swahili: 'Kubadilisha maarifa kuwa athari kupitia ushiriki wa jamii wa wakati halisi'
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
      Hebrew: 'העצמת קהילות עם תובנות מבוססות נתונים ומעורבות בזמן אמת',
      Pidgin: 'Empowering communities with data-driven insights and real-time engagement',
      Swahili: 'Kuwawezesha jamii kwa maarifa ya data na ushiriki wa wakati halisi'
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
      Hebrew: 'צור והשתתף בסקרים עם תובנות בזמן אמת וידע מבוסס מיקום',
      Pidgin: 'Create and participate in polls with real-time insights and location-based knowledge',
      Swahili: 'Unda na ushiriki katika uchaguzi na uchambuzi wa wakati halisi na maarifa ya mahali'
    }
  }
];

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'APP_SETTINGS_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Get current selections
    const currentTaglineSetting = await prisma.systemSettings.findUnique({ 
      where: { key: CURRENT_TAGLINE_KEY } 
    });
    const currentSubtitleSetting = await prisma.systemSettings.findUnique({ 
      where: { key: CURRENT_SUBTITLE_KEY } 
    });

    const currentTaglineId = currentTaglineSetting?.value || 'beyond-polls-more-than-words';
    const currentSubtitleId = currentSubtitleSetting?.value || 'transforming-insights-impact';

    // Find current selections
    const currentTaglineOption = TAGLINE_OPTIONS.find(option => option.id === currentTaglineId);
    const currentSubtitleOption = SUBTITLE_OPTIONS.find(option => option.id === currentSubtitleId);

    const response = {
      taglineOptions: TAGLINE_OPTIONS.map(option => option.english),
      currentTagline: currentTaglineOption?.english || 'Beyond Polls, More Than Words',
      subtitleOptions: SUBTITLE_OPTIONS.map(option => option.english),
      currentSubtitle: currentSubtitleOption?.english || 'Transforming insights into impact through real-time community engagement',
      taglineOptionsData: TAGLINE_OPTIONS,
      subtitleOptionsData: SUBTITLE_OPTIONS
    };

    await writeAudit({ adminId: admin.id, action: 'APP_SETTINGS_GET', outcome: 'SUCCESS' });
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching app settings:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'APP_SETTINGS_GET', outcome: 'ERROR', metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'APP_SETTINGS_UPDATE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { currentTagline, currentSubtitle } = body;

    // Get current settings to preserve unchanged values
    const currentTaglineSetting = await prisma.systemSettings.findUnique({ 
      where: { key: CURRENT_TAGLINE_KEY } 
    });
    const currentSubtitleSetting = await prisma.systemSettings.findUnique({ 
      where: { key: CURRENT_SUBTITLE_KEY } 
    });

    const currentTaglineId = currentTaglineSetting?.value || 'beyond-polls-more-than-words';
    const currentSubtitleId = currentSubtitleSetting?.value || 'transforming-insights-impact';

    // Find current selections
    const currentTaglineOption = TAGLINE_OPTIONS.find(option => option.id === currentTaglineId);
    const currentSubtitleOption = SUBTITLE_OPTIONS.find(option => option.id === currentSubtitleId);

    // Update tagline if provided
    if (currentTagline) {
      const taglineOption = TAGLINE_OPTIONS.find(option => option.english === currentTagline);
      if (!taglineOption) {
        return NextResponse.json({ error: 'Invalid tagline selection' }, { status: 400 });
      }
      
      await prisma.systemSettings.upsert({
        where: { key: CURRENT_TAGLINE_KEY },
        update: { value: taglineOption.id, updatedBy: admin.id },
        create: { key: CURRENT_TAGLINE_KEY, value: taglineOption.id, isAdminOnly: true, updatedBy: admin.id }
      });
    }

    // Update subtitle if provided
    if (currentSubtitle) {
      const subtitleOption = SUBTITLE_OPTIONS.find(option => option.english === currentSubtitle);
      if (!subtitleOption) {
        return NextResponse.json({ error: 'Invalid subtitle selection' }, { status: 400 });
      }
      
      await prisma.systemSettings.upsert({
        where: { key: CURRENT_SUBTITLE_KEY },
        update: { value: subtitleOption.id, updatedBy: admin.id },
        create: { key: CURRENT_SUBTITLE_KEY, value: subtitleOption.id, isAdminOnly: true, updatedBy: admin.id }
      });
    }

    // Get updated settings
    const updatedTaglineSetting = await prisma.systemSettings.findUnique({ 
      where: { key: CURRENT_TAGLINE_KEY } 
    });
    const updatedSubtitleSetting = await prisma.systemSettings.findUnique({ 
      where: { key: CURRENT_SUBTITLE_KEY } 
    });

    const finalTaglineId = updatedTaglineSetting?.value || currentTaglineId;
    const finalSubtitleId = updatedSubtitleSetting?.value || currentSubtitleId;

    const finalTaglineOption = TAGLINE_OPTIONS.find(option => option.id === finalTaglineId);
    const finalSubtitleOption = SUBTITLE_OPTIONS.find(option => option.id === finalSubtitleId);

    // Return updated settings
    const response = {
      taglineOptions: TAGLINE_OPTIONS.map(option => option.english),
      currentTagline: finalTaglineOption?.english || 'Beyond Polls, More Than Words',
      subtitleOptions: SUBTITLE_OPTIONS.map(option => option.english),
      currentSubtitle: finalSubtitleOption?.english || 'Transforming insights into impact through real-time community engagement',
      taglineOptionsData: TAGLINE_OPTIONS,
      subtitleOptionsData: SUBTITLE_OPTIONS
    };

    await writeAudit({ 
      adminId: admin.id, 
      action: 'APP_SETTINGS_UPDATE', 
      outcome: 'SUCCESS', 
      req,
      metadata: { 
        taglineId: finalTaglineId, 
        subtitleId: finalSubtitleId,
        updatedTagline: !!currentTagline,
        updatedSubtitle: !!currentSubtitle
      } 
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating app settings:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'APP_SETTINGS_UPDATE', outcome: 'ERROR', req, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
