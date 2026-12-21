/// <reference types="cypress" />

import { ACCOUNT, getAccountZones, getAuthHeader, visitAdminSection } from '../../../support/common';

const KEY_PREFIX = 'cypress-nua-';

function deleteLeftoverKeys(zone) {
  const accountUrl = `https://${zone.slug}.dp.${ACCOUNT.domain}/api/v1/account/${ACCOUNT.id}`;
  const headers = getAuthHeader();
  cy.request({ method: 'GET', url: `${accountUrl}/nua_clients`, headers }).then((response) => {
    expect(response.status).to.eq(200);
    (response.body['clients'] || [])
      .filter((client) => client['title'].startsWith(KEY_PREFIX))
      .forEach((client) => {
        cy.request({ method: 'DELETE', url: `${accountUrl}/nua_client/${client.client_id}`, headers }).then(
          (deleteResponse) => expect(deleteResponse.status).to.eq(204),
        );
      });
  });
}

describe('Create NUA key with the dashboard', () => {
  let accountZones;

  beforeEach(() => {
    getAccountZones().then((zones) => (accountZones = zones));
    ACCOUNT.availableZones.forEach((zone) => deleteLeftoverKeys(zone));
  });

  ACCOUNT.availableZones.forEach((zone) => {
    describe(`on ${zone.slug}`, () => {
      it('creates and deletes key', () => {
        const keyName = `${KEY_PREFIX}${Date.now()}`;

        // Leftover keys are only cleaned up in the tested zones, so never let a key be created in another one
        cy.intercept('POST', '**/nua_clients', (req) => {
          expect(req.url).to.contain(`//${zone.slug}.`);
        });

        cy.login(zone);
        visitAdminSection('configuration/nua');
        // Create NUA key
        cy.get('[data-cy="open-create-nua-key-dialog"]').click();
        cy.get('pa-modal-advanced').should('be.visible');
        cy.get('pa-modal-advanced input[name="title"]').should('be.visible').type(keyName);
        if (ACCOUNT.hasMultipleZones) {
          cy.get('[formcontrolname="zone"] .pa-field-container').should('not.have.class', 'pa-readonly');
          cy.get('[formcontrolname="zone"]').click();
          // Several zones can have "Europe" in their title, so match the whole title of the zone we want
          const { title } = accountZones.find(({ slug }) => slug === zone.slug);
          const wholeTitle = new RegExp(`^\\s*${Cypress._.escapeRegExp(title)}\\s*$`);
          cy.contains('[formcontrolname="zone"] pa-option', wholeTitle).click();
        }
        cy.get('pa-modal-advanced').get('[data-cy="save-nua-client"]').click();
        cy.get('pa-modal-dialog').get('[data-cy="close-token-dialog"]').click();
        cy.contains('pa-table-row', keyName, { timeout: 20000 }).should('contain', zone.slug);

        // Delete NUA key
        cy.get(`[data-cy="${keyName}-delete"]`).click();
        cy.get('[qa="confirmation-dialog-confirm-button"]').click();
        cy.contains('pa-table-row', keyName, { timeout: 20000 }).should('not.exist');
      });
    });
  });
});
