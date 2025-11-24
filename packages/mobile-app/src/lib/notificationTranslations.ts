import { translations, type Language } from '@/lib/i18n/translations';

export interface NotificationTranslation {
  type: string;
  message: string;
  title?: string;
}

export const notificationTranslations: Record<string, Record<Language, NotificationTranslation>> = {
  'WELCOME': {
    English: {
      type: 'WELCOME',
      title: 'Welcome to TruDat!',
      message: '🎉 Welcome to TruDat! Your email has been successfully verified. Complete your profile, verify your phone number, and start creating amazing polls to engage with your community!'
    },
    Spanish: {
      type: 'WELCOME',
      title: '¡Bienvenido a TruDat!',
      message: '🎉 ¡Bienvenido a TruDat! Su correo electrónico ha sido verificado exitosamente. Complete su perfil, verifique su número de teléfono y comience a crear encuestas increíbles para interactuar con su comunidad!'
    },
    French: {
      type: 'WELCOME',
      title: 'Bienvenue sur TruDat !',
      message: '🎉 Bienvenue sur TruDat ! Votre e-mail a été vérifié avec succès. Complétez votre profil, vérifiez votre numéro de téléphone et commencez à créer des sondages incroyables pour interagir avec votre communauté !'
    },
    German: {
      type: 'WELCOME',
      title: 'Willkommen bei TruDat!',
      message: '🎉 Willkommen bei TruDat! Ihre E-Mail wurde erfolgreich bestätigt. Vervollständigen Sie Ihr Profil, überprüfen Sie Ihre Telefonnummer und beginnen Sie mit der Erstellung großartiger Umfragen, um mit Ihrer Community zu interagieren!'
    },
    Chinese: {
      type: 'WELCOME',
      title: '欢迎来到TruDat！',
      message: '🎉 欢迎来到TruDat！您的电子邮件已成功验证。请完成您的个人资料，验证您的手机号码，并开始创建令人惊叹的投票，与您的社区互动！'
    },
    Italian: {
      type: 'WELCOME',
      title: 'Benvenuto su TruDat!',
      message: '🎉 Benvenuto su TruDat! La tua email è stata verificata con successo. Completa il tuo profilo, verifica il tuo numero di telefono e inizia a creare sondaggi incredibili per interagire con la tua comunità!'
    },
    Pidgin: {
      type: 'WELCOME',
      title: 'Welcome to TruDat!',
      message: '🎉 Welcome to TruDat! Your email has been successfully verified. Complete your profile, verify your phone number, and start creating amazing polls to engage with your community!'
    },
    Swahili: {
      type: 'WELCOME',
      title: 'Karibu Tena TruDat!',
      message: '🎉 Karibu Tena TruDat! Baraka kwa ajabu kwa baraka yako. Kumbuka namba yako ya simu, na kuanza kuunda sondages kubwa kutoka kwa kifungo cha familia!'
    },
    Portuguese: {
      type: 'WELCOME',
      title: 'Bem-vindo ao TruDat!',
      message: '🎉 Bem-vindo ao TruDat! Seu e-mail foi verificado com sucesso. Complete seu perfil, verifique seu número de telefone e comece a criar sondagens incríveis para interagir com sua comunidade!'
    },
    Russian: {
      type: 'WELCOME',
      title: 'Добро пожаловать в TruDat!',
      message: '🎉 Добро пожаловать в TruDat! Ваш электронный адрес был успешно подтвержден. Завершите свой профиль, подтвердите свой номер телефона и начните создавать удивительные опросы, чтобы взаимодействовать с вашей сообществом!'
    },
    Japanese: {
      type: 'WELCOME',
      title: 'TruDatへようこそ！',
      message: '🎉 TruDatへようこそ！メールアドレスが正常に確認されました。プロフィールを完成させ、電話番号を確認し、コミュニティとのインタラクションを始めましょう！'
    },
    Korean: {
      type: 'WELCOME',
      title: 'TruDat에 오신 것을 환영합니다!',
      message: '🎉 TruDat에 오신 것을 환영합니다! 이메일이 성공적으로 확인되었습니다. 프로필을 완성하고 전화번호를 확인하고 커뮤니티와의 상호작용을 시작하세요!'
    },
    Arabic: {
      type: 'WELCOME',
      title: 'مرحبًا بك في TruDat!',
      message: '🎉 مرحبًا بك في TruDat! تم التحقق بنجاح من عنوان بريدك الإلكتروني. أكمل ملفك الشخصي، تأكد رقم هاتفك، وابدأ إنشاء استطلاعات مذهلة لتتفاعل مع مجتمعك!'
    },
    Hindi: {
      type: 'WELCOME',
      title: 'TruDat में आपका स्वागत है!',
      message: '🎉 TruDat में आपका स्वागत है! आपका ईमेल सफलतापूर्वक सत्यापित हो गया है। अपनी प्रोफ़ाइल पूरी करें, अपना फ़ोन नंबर सत्यापित करें, और अपने समुदाय के साथ जुड़ने के लिए अद्भुत पोल बनाना शुरू करें!'
    }
  },
  'POLL_UPDATE': {
    English: {
      type: 'POLL_UPDATE',
      title: 'Poll Updated',
      message: 'A poll you are following has been updated.'
    },
    Spanish: {
      type: 'POLL_UPDATE',
      title: 'Encuesta Actualizada',
      message: 'Una encuesta que sigues ha sido actualizada.'
    },
    French: {
      type: 'POLL_UPDATE',
      title: 'Sondage Mis à Jour',
      message: 'Un sondage que vous suivez a été mis à jour.'
    },
    German: {
      type: 'POLL_UPDATE',
      title: 'Umfrage Aktualisiert',
      message: 'Eine Umfrage, der Sie folgen, wurde aktualisiert.'
    },
    Chinese: {
      type: 'POLL_UPDATE',
      title: '投票已更新',
      message: '您关注的投票已更新。'
    },
    Italian: {
      type: 'POLL_UPDATE',
      title: 'Sondaggio Aggiornato',
      message: 'Un sondaggio che segui è stato aggiornato.'
    },
    Pidgin: {
      type: 'POLL_UPDATE',
      title: 'Poll Updated',
      message: 'A poll you are following has been updated.'
    },
    Swahili: {
      type: 'POLL_UPDATE',
      title: 'Poll Imepatikana',
      message: 'Poll unayofuata imepatikana.'
    },
    Portuguese: {
      type: 'POLL_UPDATE',
      title: 'Sondagem Atualizada',
      message: 'Uma sondagem que você segue foi atualizada.'
    },
    Russian: {
      type: 'POLL_UPDATE',
      title: 'Опрос Обновлен',
      message: 'Опрос, на который вы подписаны, был обновлен.'
    },
    Japanese: {
      type: 'POLL_UPDATE',
      title: '投票が更新されました',
      message: 'フォローしている投票が更新されました。'
    },
    Korean: {
      type: 'POLL_UPDATE',
      title: '투표 업데이트됨',
      message: '팔로우하는 투표가 업데이트되었습니다.'
    },
    Arabic: {
      type: 'POLL_UPDATE',
      title: 'تم تحديث الاستطلاع',
      message: 'تم تحديث استطلاع تتبعه.'
    },
    Hindi: {
      type: 'POLL_UPDATE',
      title: 'पोल अपडेट किया गया',
      message: 'आपके द्वारा फॉलो किए जा रहे पोल को अपडेट किया गया है।'
    }
  },
  'SYSTEM': {
    English: {
      type: 'SYSTEM',
      title: 'System Notification',
      message: 'This is a system notification.'
    },
    Spanish: {
      type: 'SYSTEM',
      title: 'Notificación del Sistema',
      message: 'Esta es una notificación del sistema.'
    },
    French: {
      type: 'SYSTEM',
      title: 'Notification Système',
      message: 'Ceci est une notification système.'
    },
    German: {
      type: 'SYSTEM',
      title: 'Systembenachrichtigung',
      message: 'Dies ist eine Systembenachrichtigung.'
    },
    Chinese: {
      type: 'SYSTEM',
      title: '系统通知',
      message: '这是系统通知。'
    },
    Italian: {
      type: 'SYSTEM',
      title: 'Notifica di Sistema',
      message: 'Questa è una notifica di sistema.'
    },
    Pidgin: {
      type: 'SYSTEM',
      title: 'System Notification',
      message: 'This is a system notification.'
    },
    Swahili: {
      type: 'SYSTEM',
      title: 'Maoni ya Mfumo',
      message: 'Hizi ni maoni ya mfumo.'
    },
    Portuguese: {
      type: 'SYSTEM',
      title: 'Notificação do Sistema',
      message: 'Esta é uma notificação do sistema.'
    },
    Russian: {
      type: 'SYSTEM',
      title: 'Системное Уведомление',
      message: 'Это системное уведомление.'
    },
    Japanese: {
      type: 'SYSTEM',
      title: 'システム通知',
      message: 'これはシステム通知です。'
    },
    Korean: {
      type: 'SYSTEM',
      title: '시스템 알림',
      message: '이것은 시스템 알림입니다.'
    },
    Arabic: {
      type: 'SYSTEM',
      title: 'إشعار النظام',
      message: 'هذا إشعار نظام.'
    },
    Hindi: {
      type: 'SYSTEM',
      title: 'सिस्टम सूचना',
      message: 'यह एक सिस्टम सूचना है।'
    }
  }
};

export function translateNotification(
  notificationType: string,
  language: Language = 'English',
  customMessage?: string
): NotificationTranslation {
  // If there's a custom message, return it with the type
  if (customMessage) {
    return {
      type: notificationType,
      message: customMessage
    };
  }

  // Get the translation for the notification type
  const translation = notificationTranslations[notificationType]?.[language];
  
  if (translation) {
    return translation;
  }

  // Fallback to English if translation not found
  const englishTranslation = notificationTranslations[notificationType]?.['English'];
  
  if (englishTranslation) {
    return englishTranslation;
  }

  // Final fallback
  return {
    type: notificationType,
    title: 'Notification',
    message: 'You have a new notification.'
  };
}

export function getNotificationTitle(notificationType: string, language: Language = 'English'): string {
  const translation = translateNotification(notificationType, language);
  return translation.title || notificationType;
}

export function getNotificationMessage(notificationType: string, language: Language = 'English', customMessage?: string): string {
  const translation = translateNotification(notificationType, language, customMessage);
  return translation.message;
} 