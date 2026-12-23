/// <reference types="cypress" />

import { ACCOUNT, appPath, user } from '../../../support/common';

describe('User Login', () => {
  it('should redirect unauthenticated user to login page', function () {
    cy.visit('/at/testing');
    cy.location('pathname').should('equal', '/user/login');
  });

  it('should redirect to kb selection page after login', () => {
    cy.visit('/');
    cy.get(`input[type="email"]`).type(user.email, { log: false });
    cy.get(`input[type="password"]`).type(user.password, { log: false });
    cy.get(`button[type='submit']`).click();
    cy.location('pathname').should('equal', appPath(`/select/${ACCOUNT.slug}`));
  });

  it('should allow a visitor to login and logout', () => {
    const permanentKb = ACCOUNT.availableZones[0].permanentKb;
    cy.visit('/');
    cy.get(`input[type="email"]`).type(user.email, { log: false });
    cy.get(`input[type="password"]`).type(`${user.password}{enter}`, { log: false });
    cy.get('.select-kb-list a').contains(permanentKb.name).click();
    cy.location('pathname').should('equal', appPath(`/at/${ACCOUNT.slug}/${permanentKb.zone}/${permanentKb.slug}`));
    cy.get(`.knowledge-box-home`).should('exist');

    // logout
    cy.get('[data-cy="user-menu"]').click();
    cy.get('[data-cy="logout"]').click();
    cy.location('pathname').should('equal', '/user/login');
  });

  it('should display form validation errors', () => {
    cy.visit('/');
    cy.get('#email').clear().blur();
    cy.get('#email')
      .parent()
      .contains('hlm-field-error', 'Email is required')
      .should('be.visible');

    cy.get('#password').clear().blur();
    cy.get('#password')
      .closest('ui-password-input')
      .parent()
      .contains('hlm-field-error', 'Password is required')
      .should('be.visible');

    cy.get(`button[type='submit']`).should('be.disabled');
  });

  it('should error for an invalid user', () => {
    cy.visit('/');
    cy.get(`input[type="email"]`).type('wrong-email@gmail.com', { log: false });
    cy.get(`input[type="password"]`).type('invalid{enter}', { log: false });
    cy.get(`hlm-alert`).should('contain', 'Invalid user or credentials');
  });

  it('should error for an invalid password for existing user', () => {
    cy.visit('/');
    cy.get(`input[type="email"]`).type(user.email, { log: false });
    cy.get(`input[type="password"]`).type('invalid{enter}', { log: false });
    cy.get(`hlm-alert`).should('contain', 'Invalid user or credentials');
  });
});
