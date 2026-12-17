// -----------------------------------------------------------------------------
// Entry point of the Molekule integration: SDK wiring only. The logic lives in
// src/devices/ (service), src/scenes.js and src/widgets.js. Handlers are
// registered BEFORE connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { PurifierService, errorMessage } from './src/devices/index.js';
import { connectedMessage, message } from './src/i18n.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const service = new PurifierService(gladys);
service.configure(normalizeConfig());

// Report the application-level status shown in the Configuration screen.
async function reportStatus(error) {
  await gladys.setConnectionStatus(!error, error).catch(() => {});
}

// Read the cloud and publish the purifiers. Never throws: a failure is
// reported as a disconnected status.
async function publishPurifiers() {
  if (!hasCredentials(service.config)) {
    await reportStatus(message('notConfigured'));
    return;
  }
  try {
    await gladys.publishDiscoveredDevices(await service.discover());
    await reportStatus();
  } catch (err) {
    service.warnFailure(err);
    await reportStatus(errorMessage(err));
  }
}

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(await service.discover());
});

gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  await service.onSetValue(feature, value);
});

// Gladys polls once a minute; the service applies the configured interval.
gladys.onPoll(async () => {
  try {
    if (await service.poll()) {
      await reportStatus();
      refreshWidgets(gladys);
    }
  } catch (err) {
    service.warnFailure(err);
    await reportStatus(errorMessage(err));
    throw err;
  }
});

// Manifest action: the button of the Configuration screen.
gladys.onAction('test_connection', async () => {
  try {
    return connectedMessage(await service.test());
  } catch (err) {
    service.warnFailure(err);
    return errorMessage(err);
  }
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, service }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, service }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, service }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  service.configure(normalizeConfig(newConfig));
  await publishPurifiers();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    service.configure(normalizeConfig(await gladys.getConfig()));
    await publishPurifiers();
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await reportStatus(message('cloudError'));
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Molekule integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
