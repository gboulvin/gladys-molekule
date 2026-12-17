// -----------------------------------------------------------------------------
// Dashboard widget `purifiers`: the state of every purifier (live tiles bound
// to the device features), their cloud connection, and a refresh button.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { errorMessage } from './devices/index.js';
import { FEATURE, purifierIds } from './devices/purifier.js';
import { message } from './i18n.js';

const logger = createLogger({ name: 'widgets' });

export const PURIFIERS_WIDGET = 'purifiers';
const ACTIONS = { REFRESH: 'refresh' };

function connectionStatus(purifier) {
  if (purifier.online === undefined) {
    return { value: '—', color: WIDGET_COLORS.NEUTRAL };
  }
  return purifier.online
    ? { value: message('online'), color: WIDGET_COLORS.SUCCESS }
    : { value: message('offline'), color: WIDGET_COLORS.DANGER };
}

export const WIDGETS = {
  [PURIFIERS_WIDGET]: {
    async get(gladys, { service }) {
      logger.debug(`onWidgetGet <- ${PURIFIERS_WIDGET}`);
      const purifiers = service.list();
      const components = [];
      if (purifiers.length === 0) {
        components.push({ type: 'text', variant: 'body', text: message('noPurifier') });
      }
      for (const purifier of purifiers) {
        const ids = purifierIds(gladys, purifier.serial);
        components.push(
          {
            type: 'value',
            label: purifier.name,
            icon: 'wind',
            device_feature: ids.feature(FEATURE.FAN_SPEED),
          },
          {
            type: 'value',
            label: { en: 'Filter', fr: 'Filtre', de: 'Filter', es: 'Filtro' },
            icon: 'filter',
            device_feature: ids.feature(FEATURE.FILTER),
          },
        );
      }
      if (purifiers.length > 0) {
        components.push({
          type: 'status',
          items: purifiers.map((purifier) => ({
            label: purifier.name,
            icon: 'wifi',
            ...connectionStatus(purifier),
          })),
        });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      // The tiles are live; the connection rows follow the polls (nudged).
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, service }) {
      logger.info(`onWidgetAction <- ${PURIFIERS_WIDGET}.${actionKey}`);
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      try {
        await service.refresh();
      } catch (err) {
        throw new Error(errorMessage(err).en, { cause: err });
      }
      return message('refreshed');
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
