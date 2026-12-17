// Texts shown by the code (action messages, widget content): English, French,
// German and Spanish, picked by Gladys from the user's language.

const MESSAGES = {
  notConfigured: {
    en: 'Enter your Molekule e-mail and password in the configuration.',
    fr: "Renseignez l'e-mail et le mot de passe Molekule dans la configuration.",
    de: 'Geben Sie E-Mail und Passwort von Molekule in der Konfiguration ein.',
    es: 'Introduzca el correo y la contraseña de Molekule en la configuración.',
  },
  loginFailed: {
    en: 'Molekule login failed: check the e-mail and the password.',
    fr: 'Connexion à Molekule impossible : vérifiez l’e-mail et le mot de passe.',
    de: 'Anmeldung bei Molekule fehlgeschlagen: E-Mail und Passwort prüfen.',
    es: 'No se pudo iniciar sesión en Molekule: compruebe el correo y la contraseña.',
  },
  cloudError: {
    en: 'The Molekule cloud did not answer, try again later.',
    fr: "Le cloud Molekule n'a pas répondu, réessayez plus tard.",
    de: 'Die Molekule-Cloud hat nicht geantwortet, versuchen Sie es später erneut.',
    es: 'La nube de Molekule no respondió, inténtelo más tarde.',
  },
  unknownPurifier: {
    en: 'Unknown purifier.',
    fr: 'Purificateur inconnu.',
    de: 'Unbekannter Luftreiniger.',
    es: 'Purificador desconocido.',
  },
  noPurifier: {
    en: 'No purifier yet: add them from the Discovery tab.',
    fr: "Aucun purificateur : ajoutez-les depuis l'onglet Découverte.",
    de: 'Noch kein Luftreiniger: Fügen Sie sie im Tab „Erkennung“ hinzu.',
    es: 'Aún no hay purificadores: añádalos desde la pestaña Descubrimiento.',
  },
  refreshed: {
    en: 'Purifiers refreshed.',
    fr: 'Purificateurs actualisés.',
    de: 'Luftreiniger aktualisiert.',
    es: 'Purificadores actualizados.',
  },
  online: { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' },
  offline: { en: 'Offline', fr: 'Hors ligne', de: 'Offline', es: 'Sin conexión' },
};

/** The multi-language object of a message. */
export function message(key) {
  return MESSAGES[key];
}

/** Message for a connection test: the account answered with N purifiers. */
export function connectedMessage(count) {
  return {
    en: `Connected: ${count} purifier(s) found.`,
    fr: `Connecté : ${count} purificateur(s) trouvé(s).`,
    de: `Verbunden: ${count} Luftreiniger gefunden.`,
    es: `Conectado: ${count} purificador(es) encontrado(s).`,
  };
}

/** Message for a command done on a purifier. */
export function doneMessage(name) {
  return {
    en: `Command sent to ${name}.`,
    fr: `Commande envoyée à ${name}.`,
    de: `Befehl an ${name} gesendet.`,
    es: `Comando enviado a ${name}.`,
  };
}
