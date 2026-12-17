# Molekule

Steuern Sie Ihre Molekule-Luftreiniger über die Molekule-Cloud aus Gladys: Ein/Aus, Lüfterstufe und Filterlebensdauer.

## Installation

Öffnen Sie in Gladys **Integrationen** und dann den Store der externen Integrationen. Suchen Sie **Molekule** und klicken Sie auf **Installieren**. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie E-Mail und Passwort Ihres Molekule-App-Kontos ein. Optional stellen Sie das Aktualisierungsintervall (mindestens eine Minute) und die Schwelle für schwachen Filter ein (standardmäßig 10 %). Speichern Sie und nutzen Sie **Verbindung testen**. Die Integration arbeitet nur über die Molekule-Cloud: Es gibt keine lokale Verbindung.

## Verwendung

Öffnen Sie den Tab **Erkennung** und fügen Sie Ihre Luftreiniger hinzu. Jeder hat drei Funktionen: **Ein/Aus**, **Lüfterstufe** (1 bis 6) und **Restlebensdauer des Filters** (%, nur lesbar). Die Luftqualität wird nicht angeboten.

## Szenen und Dashboards

**Auslöser**: _Filter schwach_ (die Filterlebensdauer sinkt auf die eingestellte Schwelle) und _Luftreiniger offline_ (ein Luftreiniger verliert die Cloud-Verbindung). Jeder löst einmal beim Zustandswechsel aus und lässt sich nach Luftreiniger filtern.

**Aktionen**: _Luftreiniger ein- oder ausschalten_, _Lüfterstufe einstellen_ (1 bis 6) und _Luftreiniger aktualisieren_.

**Widget** _Molekule-Luftreiniger_: Lüfterstufe und Filter jedes Luftreinigers (live), ihre Verbindung und eine Aktualisieren-Taste.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-molekule/issues). Veröffentlichen Sie nie Ihr Passwort oder Tokens.
