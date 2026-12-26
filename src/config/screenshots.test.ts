import { describe, expect, it } from 'vitest';
import { findScreenshot, groupScreenshots, screenshotNames } from './screenshots';

describe('groupScreenshots', () => {
  it('pairs each full-size file with its small one by name', () => {
    const pictures = groupScreenshots({
      '../assets/screenshots/dashboard.png': '/full/dashboard.png',
      '../assets/screenshots/dashboard-small.png': '/small/dashboard.png',
      '../assets/screenshots/logs-small.png': '/small/logs.png',
      '../assets/screenshots/logs.png': '/full/logs.png',
    });

    expect(pictures.get('dashboard')).toEqual({ full: '/full/dashboard.png', small: '/small/dashboard.png' });
    expect(pictures.get('logs')).toEqual({ full: '/full/logs.png', small: '/small/logs.png' });
    expect(pictures.size).toBe(2);
  });

  it('shows a picture without a small version at full size', () => {
    const pictures = groupScreenshots({ '../assets/screenshots/settings.png': '/full/settings.png' });

    expect(pictures.get('settings')).toEqual({ full: '/full/settings.png', small: '/full/settings.png' });
  });

  it('ignores a small file whose full-size picture is missing', () => {
    expect(groupScreenshots({ '../assets/screenshots/x-small.png': '/small/x.png' }).size).toBe(0);
  });
});

describe('the screenshots of the app', () => {
  const names = [
    'adding_blocklist',
    'adding_custom_upstream_server',
    'adding_zone_record',
    'allow_lists',
    'block_lists',
    'check_for_updates',
    'custom_upstream_server_url',
    'dashboard',
    'dnssec_and_rebinding_protection',
    'events_view',
    'export_zones',
    'logs',
    'menubar_menu',
    'own_zone_records',
    'own_zones',
    'recursive_lookup_chart',
    'remote_admin_functionality',
    'remote_admin_setup',
    'remote_web_based_admin_login',
    'settings',
    'statistics',
    'upstream_dns_server_configuration',
    'upstream_dns_servers',
  ];

  it('has every picture, named after its file', () => {
    expect(screenshotNames()).toEqual(names);
  });

  it.each(names)('has a small and a full-size file for %s', (name) => {
    const files = findScreenshot(name);

    expect(files?.full).toMatch(/\.png/);
    expect(files?.small).toMatch(/-small.*\.png/);
    expect(files?.small).not.toBe(files?.full);
  });

  it('has nothing for an unknown name', () => {
    expect(findScreenshot('nothing')).toBeUndefined();
  });
});
