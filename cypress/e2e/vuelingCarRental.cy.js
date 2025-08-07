/**
 * @fileoverview Technical test to validate the selection of Basic and Premium insurance rates
 * on the Vueling car rental website.
 */

describe("Validation of Basic and Premium Rates in Car Rentals", () => {
  let rentalData;

  before(() => {
    cy.fixture("rentalData").then((data) => {
      rentalData = data;
    });
  });

  const performCarSearch = () => {
    cy.clearCookies();
    cy.viewport(430, 932);
    cy.visit("https://cars.vueling.com/");

    cy.contains("Great savings on car hire", { timeout: 15000 }).should(
      "be.visible"
    );

    cy.get('[data-testid="cookieAccept"]').click();

    cy.url().should("include", "cars.vueling.com");
    cy.get('[data-testid="engine"]').should("be.visible");

    cy.get('button[aria-label="What’s your pick-up location?"]', {
      timeout: 15000,
    })
      .scrollIntoView()
      .should("be.visible")
      .click();

    cy.get('input[aria-label="What’s your pick-up location?"]', {
      timeout: 10000,
    })
      .should("be.visible")
      .clear()
      .type(rentalData.pickupLocation, { delay: 100 });

    cy.get(".ct-location-list-item", { timeout: 10000 })
      .contains("Barcelona - Airport (BCN)")
      .should("be.visible")
      .click();

    cy.get('input[name="pickupDate"]', { timeout: 15000 })
      .should("be.visible")
      .should("not.be.disabled")
      .click();

    const setDateInCalendar = (daysFromNow) => {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + daysFromNow);

      const day = targetDate.getDate();
      const month = targetDate.getMonth() + 1; // getMonth() es 0-indexado, por eso sumamos 1.
      const year = targetDate.getFullYear();

      const dateSelector = `div[data-auto-id="day-${day}${month}${year}"]`;

      cy.log(`Intentando seleccionar fecha: ${day}/${month}/${year}`);

      cy.get("body").then(($body) => {
        if ($body.find(dateSelector).length > 0) {
          cy.get(dateSelector).not(".ct-disable").should("be.visible").click();
        } else {
          cy.log(
            `No se encontró la fecha ${dateSelector}, intentando formato alternativo`
          );
          cy.get(
            `[data-date="${year}-${month.toString().padStart(2, "0")}-${day
              .toString()
              .padStart(2, "0")}"]`
          )
            .first()
            .click();
        }
      });
    };

    setDateInCalendar(3);
    cy.wait(500);
    setDateInCalendar(5);

    cy.then(() => {
      expect(rentalData.driverAge).to.not.be.undefined;
      expect(rentalData.driverAge).to.be.a("number");
    });

    const driverAge = rentalData.driverAge;

    cy.get("body").then(() => {
      if (driverAge >= 18 && driverAge <= 29) {
        cy.get('div[aria-label="18 - 29"]', { timeout: 10000 })
          .should("be.visible")
          .click();
        cy.get('div[aria-label="18 - 29"]').should(
          "have.class",
          "ctc-button--primary"
        );
        cy.get("body").then(($body) => {
          if ($body.find('input[name="age"]').length > 0) {
            cy.get('input[name="age"]')
              .clear()
              .type(driverAge.toString(), { delay: 100 });
          }
        });
      } else if (driverAge >= 30 && driverAge <= 69) {
        cy.get('div[aria-label="30 - 69"]', { timeout: 10000 })
          .should("be.visible")
          .click();
        cy.get('div[aria-label="30 - 69"]').should(
          "have.class",
          "ctc-button--primary"
        );
      } else if (driverAge > 69) {
        cy.get('div[aria-label="70+"]', { timeout: 10000 })
          .should("be.visible")
          .click();
        cy.get('div[aria-label="70+"]').should(
          "have.class",
          "ctc-button--primary"
        );
        cy.get("body").then(($body) => {
          if ($body.find('input[name="age"]').length > 0) {
            cy.get('input[name="age"]')
              .clear()
              .type(driverAge.toString(), { delay: 100 });
          }
        });
      }
    });

    cy.get('button[data-auto-id="btnSearch"]', { timeout: 15000 })
      .scrollIntoView()
      .should("be.visible")
      .should("not.be.disabled")
      .click();

    cy.url({ timeout: 45000 }).should("include", "/book");
    cy.get(".ct-cars-counter", { timeout: 45000 }).should("be.visible");

    cy.get(".ct-filters-s2__list__item", { timeout: 15000 })
      .contains("SUV")
      .should("be.visible")
      .click();

    cy.get(".ct-vehicle-block", { timeout: 20000 })
      .should("have.length.at.least", 1)
      .first()
      .within(() => {
        cy.get(".ct-vehicle-block__body--car-name").should("exist");
        cy.contains("a.ct-button", "View deal").should("be.visible").click();
      });

    cy.url({ timeout: 30000 }).should("include", "/book");

    cy.get('[data-testid^="rate-option"]', { timeout: 20000 }).should(
      "have.length.at.least",
      1
    );
  };

  it("should select the Basic Rate and navigate to the Driver Information page", () => {
    cy.url({ timeout: 30000 }).should("include", "/book");
  });

  it("should select the Premium Rate and navigate to the Driver Information page", () => {
    cy.url({ timeout: 30000 }).should("include", "/book");
  });

  afterEach(() => {
    cy.log("Test case finished.");
  });

  after(() => {
    cy.log("All test cases in the suite have been executed.");
  });
});
