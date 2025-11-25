import { describe, test, expect } from '@jest/globals';
import fc from 'fast-check';
import alertService, { AlertType } from '../src/services/alertService.js';

// Feature: expense-tracker-ai, Property 26: Overspending alert with overage
describe('Property 26: Overspending alert with overage', () => {
  test('for any scenario where predicted spending exceeds budget, the alert should display the correct overage amount calculated as (predicted - budget)', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // budget
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // current spending
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // predicted spending base
        (budget, currentSpending, predictedBase) => {
          // Ensure predicted spending exceeds budget
          const predictedSpending = budget + predictedBase;
          
          const alerts = alertService.generateAlerts(currentSpending, budget, predictedSpending);
          
          // Find the predicted overspending alert
          const predictedAlert = alerts.find(a => a.type === AlertType.PREDICTED_OVERSPENDING);
          
          // Should have a predicted overspending alert
          expect(predictedAlert).toBeDefined();
          
          if (predictedAlert) {
            // Calculate expected overage
            const expectedOverage = predictedSpending - budget;
            
            // Overage should be correct
            expect(predictedAlert.overage).toBeCloseTo(expectedOverage, 2);
            
            // Message should contain the overage
            expect(predictedAlert.message).toContain(expectedOverage.toFixed(2));
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 27: Budget exceeded alert
describe('Property 27: Budget exceeded alert', () => {
  test('for any scenario where current spending exceeds budget, a critical alert should be displayed with the correct overage amount calculated as (spending - budget)', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // budget
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // spending base
        (budget, spendingBase) => {
          // Ensure current spending exceeds budget
          const currentSpending = budget + spendingBase;
          
          const alerts = alertService.generateAlerts(currentSpending, budget);
          
          // Find the critical alert
          const criticalAlert = alerts.find(a => a.type === AlertType.CRITICAL);
          
          // Should have a critical alert
          expect(criticalAlert).toBeDefined();
          
          if (criticalAlert) {
            // Calculate expected overage
            const expectedOverage = currentSpending - budget;
            
            // Overage should be correct
            expect(criticalAlert.overage).toBeCloseTo(expectedOverage, 2);
            
            // Message should contain the overage
            expect(criticalAlert.message).toContain(expectedOverage.toFixed(2));
            
            // Should indicate it's critical
            expect(criticalAlert.message.toLowerCase()).toContain('critical');
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 28: Overage calculation correctness
describe('Property 28: Overage calculation correctness', () => {
  test('for any spending amount and budget amount where spending > budget, the calculated overage should equal the absolute difference between them', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // budget
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // spending base
        (budget, spendingBase) => {
          // Skip if values are invalid
          if (!isFinite(budget) || !isFinite(spendingBase)) {
            return true;
          }
          
          // Ensure spending exceeds budget
          const spending = budget + spendingBase;
          
          const overage = alertService.calculateOverage(spending, budget);
          
          // Calculate expected overage
          const expectedOverage = spending - budget;
          
          // Overage should be correct
          expect(overage).toBeCloseTo(expectedOverage, 2);
          
          // Overage should be positive
          expect(overage).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('for any spending amount less than or equal to budget, the calculated overage should be zero', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // budget
        fc.float({ min: Math.fround(0), max: Math.fround(1), noNaN: true }), // spending ratio (0 to 1)
        (budget, ratio) => {
          const spending = budget * ratio;
          
          const overage = alertService.calculateOverage(spending, budget);
          
          // Overage should be zero
          expect(overage).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Additional tests for warning level
describe('Alert System - Warning Level', () => {
  test('should generate warning when spending is between 80% and 100% of budget', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(100), max: Math.fround(10000), noNaN: true }), // budget
        fc.float({ min: Math.fround(0.8), max: Math.fround(1.0), noNaN: true }), // spending ratio
        (budget, ratio) => {
          // Skip if values are invalid
          if (!isFinite(budget) || !isFinite(ratio)) {
            return true;
          }
          
          const currentSpending = budget * ratio;
          
          const alerts = alertService.generateAlerts(currentSpending, budget);
          
          // Should have a warning alert
          const warningAlert = alerts.find(a => a.type === AlertType.WARNING);
          expect(warningAlert).toBeDefined();
          
          if (warningAlert) {
            // Should have percentage
            expect(warningAlert.percentage).toBeDefined();
            expect(warningAlert.percentage).toBeGreaterThanOrEqual(80);
            expect(warningAlert.percentage).toBeLessThanOrEqual(100);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Test for no alerts when within budget
describe('Alert System - Within Budget', () => {
  test('should generate no critical/warning alerts when spending is below 80% of budget', () => {
    fc.assert(
      fc.property(
        fc.float({ min: Math.fround(100), max: Math.fround(10000), noNaN: true }), // budget
        fc.float({ min: Math.fround(0), max: Math.fround(0.79), noNaN: true }), // spending ratio
        (budget, ratio) => {
          const currentSpending = budget * ratio;
          
          const alerts = alertService.generateAlerts(currentSpending, budget);
          
          // Should not have critical or warning alerts
          const criticalAlert = alerts.find(a => a.type === AlertType.CRITICAL);
          const warningAlert = alerts.find(a => a.type === AlertType.WARNING);
          
          expect(criticalAlert).toBeUndefined();
          expect(warningAlert).toBeUndefined();
          
          // Should have a "none" alert indicating all is well
          const noneAlert = alerts.find(a => a.type === AlertType.NONE);
          expect(noneAlert).toBeDefined();
        }
      ),
      { numRuns: 100 }
    );
  });
});
