# Molekule

Control your Molekule air purifiers from Gladys through the Molekule cloud: power, fan speed and filter life.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **Molekule** and click **Install**. Wait for the container to start.

## Configuration

Open the **Configuration** tab and enter the e-mail and password of your Molekule app account. Optionally set the refresh interval (one minute minimum) and the filter-low threshold (10 % by default). Save, then use **Test the connection**. The integration only works through the Molekule cloud: there is no local connection.

## Usage

Open the **Discovery** tab and add your purifiers. Each one has three features: **Power** (on/off), **Fan speed** (1 to 6) and **Filter life remaining** (%, read only). Air quality is not exposed.

## Scenes and dashboards

**Triggers**: _Filter low_ (the filter life drops to the configured threshold) and _Purifier offline_ (a purifier loses its cloud connection). Each fires once, when the state changes, and can be filtered by purifier.

**Actions**: _Turn a purifier on or off_, _Set the fan speed_ (1 to 6) and _Refresh the purifiers_.

**Widget** _Molekule purifiers_: fan speed and filter life of each purifier (live), their connection, and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-molekule/issues). Never post your password or tokens.
