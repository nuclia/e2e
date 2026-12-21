import { closeButton, nucliaSearchResultsSelector, viewerSelector } from '../e2e/selectors/widget-selectors';

const ZONES = {
  europe: 'europe-1',
  usa: 'aws-us-east-2-1',
  dev: 'gcp-dev-1',
};

export const ACCOUNT_STAGE = {
  id: '23d9209a-34be-4648-8ef0-5b522f9976be',
  slug: 'testing',
  domain: 'stashify.cloud',
  hasMultipleZones: true,
  availableZones: [
    {
      slug: ZONES['europe'],
      title: 'Europe (Google)',
      permanentKb: {
        name: 'permanent',
        slug: 'permanent',
        id: 'baa24d32-9240-4d90-bd00-2e6f25b13668',
        zone: ZONES['europe'],
      },
      emptyKb: {
        name: 'permanent-empty',
        slug: 'permanent-empty',
        id: '1efc5a33-bc5a-490c-8b47-b190beee212d',
        zone: ZONES['europe'],
      },
      askUrl: 'https://nuclia.github.io/frontend/e2e/ask.html',
      citationsUrl: 'https://nuclia.github.io/frontend/e2e/citations.html',
      findUrl: 'https://nuclia.github.io/frontend/e2e/find.html',
    },
  ],
  permanentKbCount: 2,
};

export const ACCOUNT_PROD = {
  id: '5cec111b-ea23-4b0c-a82a-d1a666dd1fd2',
  slug: 'prgs-adp-nuclia-testing-e2e',
  domain: 'progress.cloud',
  hasMultipleZones: true,
  availableZones: [
    {
      slug: ZONES['europe'],
      title: 'Europe',
      permanentKb: {
        name: 'permanent',
        slug: 'permanent',
        id: 'f639477f-dd3d-4509-b278-7ab20ff73bd1',
        zone: ZONES['europe'],
      },
      emptyKb: {
        name: 'permanent-empty',
        slug: 'permanent-empty',
        id: '6176242a-b15d-459b-b4b9-5740fc1fed72',
        zone: ZONES['europe'],
      },
      askUrl: 'https://nuclia.github.io/frontend/e2e/prod/ask-europe.html',
      citationsUrl: 'https://nuclia.github.io/frontend/e2e/prod/citations-europe.html',
      findUrl: 'https://nuclia.github.io/frontend/e2e/prod/find-europe.html',
    },
    {
      slug: ZONES['usa'],
      title: 'USA',
      permanentKb: {
        name: 'permanent USA',
        slug: 'permanent-usa',
        id: 'b6805475-88da-47a0-a8fb-a044919f692e',
        zone: ZONES['usa'],
      },
      emptyKb: {
        name: 'permanent-empty USA',
        slug: 'permanent-empty-usa',
        id: '53861c47-20b2-4c6f-bd7a-3286ca5bec13',
        zone: ZONES['usa'],
      },
      askUrl: 'https://nuclia.github.io/frontend/e2e/prod/ask-usa.html',
      citationsUrl: 'https://nuclia.github.io/frontend/e2e/prod/citations-usa.html',
      findUrl: 'https://nuclia.github.io/frontend/e2e/prod/find-usa.html',
    },
  ],
  permanentKbCount: 4,
};

export const ACCOUNT_DEV = {
  //eric+e2e@nuclia.com
  id: '22e77dea-3552-45ad-b387-1c8755f9c3cc',
  slug: 'testing',
  domain: 'gcp-global-dev-1.nuclia.io',
  hasMultipleZones: false,
  availableZones: [
    {
      slug: ZONES['dev'],
      title: 'Regional gcp-dev-1',
      permanentKb: {
        name: 'permanent',
        slug: 'permanent',
        id: '0d773aed-bfb8-4228-a9d7-ed9f0ff171eb',
        zone: ZONES['dev'],
      },
      emptyKb: {
        name: 'permanent-empty',
        slug: 'permanent-empty',
        id: '065ce433-e294-494c-9dc7-56c7230dbf16',
        zone: ZONES['dev'],
      },
      askUrl: 'https://nuclia.github.io/frontend/e2e/dev/ask.html',
      citationsUrl: 'https://nuclia.github.io/frontend/e2e/dev/citations.html',
      findUrl: 'https://nuclia.github.io/frontend/e2e/dev/find.html',
    },
  ],
  permanentKbCount: 2,
};

export const ACCOUNT =
  `${Cypress.env('RUNNING_ENV')}` === 'prod'
    ? ACCOUNT_PROD
    : `${Cypress.env('RUNNING_ENV')}` === 'dev'
      ? ACCOUNT_DEV
      : ACCOUNT_STAGE;

export const user = {
  email: `${Cypress.env('USER_NAME')}`,
  password: `${Cypress.env('USER_PWD')}`,
};

export function getAuthHeader(synchronous = true) {
  const headers = { Authorization: `Bearer ${Cypress.env('BEARER_TOKEN')}` };
  if (synchronous) {
    headers['x-synchronous'] = true;
  }
  return headers;
}

// All the zones the account can use, with the titles displayed in the dashboard.
// It can be more than `ACCOUNT.availableZones`, which only contains the zones we test.
export function getAccountZones() {
  return cy
    .request({
      method: 'GET',
      url: `https://accounts.${ACCOUNT.domain}/api/v1/account/${ACCOUNT.slug}/zones`,
      headers: getAuthHeader(),
    })
    .then((response) => {
      expect(response.status).to.eq(200);
      return response.body;
    });
}

export function onlyPermanentKb(mode) {
  const authHeader = { Authorization: `Bearer ${Cypress.env('BEARER_TOKEN')}` };
  ACCOUNT.availableZones.forEach((zone) => {
    cy.request({
      method: 'GET',
      url: `https://${zone.slug}.dp.${ACCOUNT.domain}/api/v1/account/${ACCOUNT.id}/kbs${mode ? '?mode=' + mode : ''}`,
      headers: authHeader,
    }).then((response) => {
      expect(response.status).to.eq(200);

      const max = mode === 'agent_no_memory' ? 0 : 2;
      if (response.body.length > max) {
        response.body.forEach((kb) => {
          if (!kb.slug.includes('permanent')) {
            cy.request({
              method: 'DELETE',
              url: `https://${zone.slug}.dp.${ACCOUNT.domain}/api/v1/account/${ACCOUNT.id}/kb/${kb.id}`,
              headers: authHeader,
            }).then((deleteResponse) => {
              expect(deleteResponse.status).to.eq(204);
            });
          }
        });
      }
    });
  });
}

export const goTo = (navbarItemSelector, popup = false) => {
  cy.get('.app-navbar').trigger('mouseover');
  cy.get(`[data-cy="${navbarItemSelector}"]`).click();
  if (!popup) {
    // make sure the sidebar collapses
    cy.get('app-kb-switch').click();
    cy.get('app-kb-switch').click();
  }
};

// Path prefix of the app under test, taken from the base URL
// (e.g. `/rag` for https://platform.<env>/rag, empty when the app lives at the root).
export function appPath(path = '') {
  const prefix = new URL(Cypress.config('baseUrl')).pathname.replace(/\/$/, '');
  return `${prefix}${path}`;
}

// `admin` app lives under `/admin` on the platform host, not under the rag base URL —
// visit it directly with JWT injected instead of clicking through the in-app menu.
export function getAdminOrigin() {
  return `https://platform.${ACCOUNT.domain}/admin`;
}

export function visitAdminSection(path) {
  cy.visit(`${getAdminOrigin()}/at/${ACCOUNT.slug}/${path}`, {
    onBeforeLoad(win) {
      win.localStorage.setItem('JWT_KEY', Cypress.env('BEARER_TOKEN'));
      win.localStorage.setItem('PDP_SENTRY_TRACKING', 'false');
    },
  });
}

export const closeViewer = () => {
  cy.get(nucliaSearchResultsSelector).shadow().find(`${viewerSelector} ${closeButton}`).click();
};

export const COWORK_STAGE_ACCOUNT = {
  id: '3b23ef46-00ac-488b-8654-cf4b66e5c4f0',
  slug: 'e2e-cowork',
  domain: 'stashify.cloud',
  coworkDomain: 'rag.stashify.cloud',
  availableZones: [
    {
      slug: ZONES['europe'],
      title: 'Europe',
      permanentKb: {
        name: 'E2E Cowork Permanent',
        slug: 'e2e-cowork-permanent',
        id: '036344dd-0afa-441a-92c2-5aafa8c23f06',
        zone: ZONES['europe'],
      },
      emptyKb: {
        name: 'E2E Cowork Empty',
        slug: 'e2e-cowork-empty',
        id: 'acb4a49d-ec46-456b-9a00-a86d5a28d150',
        zone: ZONES['europe'],
      },
    },
  ],
};

export const COWORK_PROD_ACCOUNT = {
  id: '6cf4bd83-cc45-4b3c-86b8-fb21b2132917',
  slug: 'prgs-adp-nuclia-e2e-cowork',
  domain: 'progress.cloud',
  coworkDomain: 'rag.progress.cloud',
  availableZones: [
    {
      slug: ZONES['europe'],
      title: 'Europe',
      permanentKb: {
        name: 'E2E Cowork Permanent',
        slug: 'e2e-cowork-permanent',
        id: 'f70d9041-e4d3-4b30-8fe5-1db62ff7eebd',
        zone: ZONES['europe'],
      },
      emptyKb: {
        name: 'E2E Cowork Empty',
        slug: 'e2e-cowork-empty',
        id: '4d1aad16-fdec-4292-b617-d01dd1eb6270',
        zone: ZONES['europe'],
      },
    },
  ],
};

export const COWORK_DEV_ACCOUNT = {
  id: 'TODO',
  slug: 'e2e-cowork-dev',
  domain: 'gcp-global-dev-1.nuclia.io',
  coworkDomain: 'rag.gcp-global-dev-1.nuclia.io',
  availableZones: [
    {
      slug: ZONES['europe'],
      title: 'Europe',
      permanentKb: {
        name: 'E2E Cowork Permanent',
        slug: 'e2e-cowork-permanent',
        id: 'TODO',
        zone: ZONES['europe'],
      },
      emptyKb: {
        name: 'E2E Cowork Empty',
        slug: 'e2e-cowork-empty',
        id: 'TODO',
        zone: ZONES['europe'],
      },
    },
  ],
};

const COWORK_ACCOUNTS = {
  prod: COWORK_PROD_ACCOUNT,
  dev: COWORK_DEV_ACCOUNT,
  stage: COWORK_STAGE_ACCOUNT,
};

export const COWORK_ACCOUNT = COWORK_ACCOUNTS[`${Cypress.env('RUNNING_ENV')}`] || COWORK_STAGE_ACCOUNT;

export function getCoworkAuthHeader(synchronous = true) {
  const headers = { Authorization: `Bearer ${Cypress.env('COWORK_BEARER_TOKEN')}` };
  if (synchronous) {
    headers['x-synchronous'] = true;
  }
  return headers;
}
