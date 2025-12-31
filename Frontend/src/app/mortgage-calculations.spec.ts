import { TestBed } from '@angular/core/testing';
import * as fc from 'fast-check';
import { MortgageCalculatorComponent, MortgageParameters, MortgageCalculation } from './features/mortgage-calculator/mortgage-calculator.component';

describe('Mortgage Calculator Property Tests', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MortgageCalculatorComponent]
    });
  });

  describe('Property 23: Mortgage calculator computes correctly', () => {
    /**
     * Feature: real-estate-listing-website, Property 23: Mortgage calculator computes correctly
     * Validates: Requirements 7.2
     */
    it('should compute correct monthly payments for valid mortgage parameters', () => {
      fc.assert(
        fc.property(
          // Generate valid mortgage parameters
          fc.record({
            propertyPrice: fc.float({ min: Math.fround(50000), max: Math.fround(10000000), noNaN: true }),
            downPayment: fc.float({ min: Math.fround(0), max: Math.fround(1000000), noNaN: true }),
            interestRate: fc.float({ min: Math.fround(0.1), max: Math.fround(25), noNaN: true }),
            loanTermYears: fc.integer({ min: 1, max: 50 })
          }).filter(params => 
            params.downPayment < params.propertyPrice && 
            params.downPayment >= 0 &&
            params.propertyPrice > 0 &&
            params.interestRate > 0 &&
            params.loanTermYears > 0
          ),
          (params: MortgageParameters) => {
            const result = MortgageCalculatorComponent.calculateMortgagePayment(params);
            
            // Should return a valid calculation
            expect(result).not.toBeNull();
            
            if (result) {
              // Monthly payment should be positive and finite
              expect(result.monthlyPayment).toBeGreaterThan(0);
              expect(isFinite(result.monthlyPayment)).toBe(true);
              
              // Total payment should be monthly payment * number of months
              const expectedTotalPayment = result.monthlyPayment * params.loanTermYears * 12;
              expect(Math.abs(result.totalPayment - expectedTotalPayment)).toBeLessThan(0.01);
              
              // Principal amount should equal property price minus down payment
              const expectedPrincipal = params.propertyPrice - params.downPayment;
              expect(Math.abs(result.principalAmount - expectedPrincipal)).toBeLessThan(0.01);
              
              // Total interest should be total payment minus principal
              const expectedTotalInterest = result.totalPayment - result.principalAmount;
              expect(Math.abs(result.totalInterest - expectedTotalInterest)).toBeLessThan(0.01);
              
              // Breakdown should be consistent
              expect(Math.abs(result.breakdown.principal - result.principalAmount)).toBeLessThan(0.01);
              expect(Math.abs(result.breakdown.interest - result.totalInterest)).toBeLessThan(0.01);
              
              // Monthly breakdown should sum to monthly payment
              const monthlySum = result.breakdown.monthlyPrincipal + result.breakdown.monthlyInterest;
              expect(Math.abs(monthlySum - result.monthlyPayment)).toBeLessThan(0.01);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle edge cases correctly', () => {
      // Test with minimum down payment (0)
      const params1: MortgageParameters = {
        propertyPrice: 100000,
        downPayment: 0,
        interestRate: 5.0,
        loanTermYears: 30
      };
      
      const result1 = MortgageCalculatorComponent.calculateMortgagePayment(params1);
      expect(result1).not.toBeNull();
      expect(result1!.principalAmount).toBe(100000);
      
      // Test with high down payment
      const params2: MortgageParameters = {
        propertyPrice: 500000,
        downPayment: 400000,
        interestRate: 6.5,
        loanTermYears: 15
      };
      
      const result2 = MortgageCalculatorComponent.calculateMortgagePayment(params2);
      expect(result2).not.toBeNull();
      expect(result2!.principalAmount).toBe(100000);
      
      // Test with short loan term
      const params3: MortgageParameters = {
        propertyPrice: 200000,
        downPayment: 40000,
        interestRate: 4.5,
        loanTermYears: 5
      };
      
      const result3 = MortgageCalculatorComponent.calculateMortgagePayment(params3);
      expect(result3).not.toBeNull();
      expect(result3!.monthlyPayment).toBeGreaterThan(0);
    });
  });

  describe('Property 24: Invalid mortgage parameters show validation', () => {
    /**
     * Feature: real-estate-listing-website, Property 24: Invalid mortgage parameters show validation
     * Validates: Requirements 7.3
     */
    it('should return null for invalid mortgage parameters', () => {
      fc.assert(
        fc.property(
          fc.oneof(
            // Invalid property price (zero or negative)
            fc.record({
              propertyPrice: fc.oneof(fc.constant(0), fc.float({ min: Math.fround(-1000000), max: Math.fround(0), noNaN: true })),
              downPayment: fc.float({ min: Math.fround(0), max: Math.fround(100000), noNaN: true }),
              interestRate: fc.float({ min: Math.fround(0.1), max: Math.fround(25), noNaN: true }),
              loanTermYears: fc.integer({ min: 1, max: 50 })
            }),
            // Invalid down payment (negative or >= property price)
            fc.record({
              propertyPrice: fc.float({ min: Math.fround(100000), max: Math.fround(1000000), noNaN: true }),
              downPayment: fc.oneof(
                fc.float({ min: Math.fround(-100000), max: Math.fround(-0.01), noNaN: true }),
                fc.float({ min: Math.fround(1000000), max: Math.fround(2000000), noNaN: true })
              ),
              interestRate: fc.float({ min: Math.fround(0.1), max: Math.fround(25), noNaN: true }),
              loanTermYears: fc.integer({ min: 1, max: 50 })
            }),
            // Invalid interest rate (zero or negative)
            fc.record({
              propertyPrice: fc.float({ min: Math.fround(100000), max: Math.fround(1000000), noNaN: true }),
              downPayment: fc.float({ min: Math.fround(0), max: Math.fround(50000), noNaN: true }),
              interestRate: fc.oneof(fc.constant(0), fc.float({ min: Math.fround(-25), max: Math.fround(0), noNaN: true })),
              loanTermYears: fc.integer({ min: 1, max: 50 })
            }),
            // Invalid loan term (zero or negative)
            fc.record({
              propertyPrice: fc.float({ min: Math.fround(100000), max: Math.fround(1000000), noNaN: true }),
              downPayment: fc.float({ min: Math.fround(0), max: Math.fround(50000), noNaN: true }),
              interestRate: fc.float({ min: Math.fround(0.1), max: Math.fround(25), noNaN: true }),
              loanTermYears: fc.oneof(fc.constant(0), fc.integer({ min: -50, max: 0 }))
            })
          ),
          (params: MortgageParameters) => {
            const result = MortgageCalculatorComponent.calculateMortgagePayment(params);
            
            // Should return null for invalid parameters
            expect(result).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should validate specific invalid cases', () => {
      // Zero property price
      expect(MortgageCalculatorComponent.calculateMortgagePayment({
        propertyPrice: 0,
        downPayment: 0,
        interestRate: 5.0,
        loanTermYears: 30
      })).toBeNull();

      // Negative property price
      expect(MortgageCalculatorComponent.calculateMortgagePayment({
        propertyPrice: -100000,
        downPayment: 0,
        interestRate: 5.0,
        loanTermYears: 30
      })).toBeNull();

      // Negative down payment
      expect(MortgageCalculatorComponent.calculateMortgagePayment({
        propertyPrice: 500000,
        downPayment: -10000,
        interestRate: 5.0,
        loanTermYears: 30
      })).toBeNull();

      // Down payment >= property price
      expect(MortgageCalculatorComponent.calculateMortgagePayment({
        propertyPrice: 300000,
        downPayment: 300000,
        interestRate: 5.0,
        loanTermYears: 30
      })).toBeNull();

      // Zero interest rate
      expect(MortgageCalculatorComponent.calculateMortgagePayment({
        propertyPrice: 400000,
        downPayment: 80000,
        interestRate: 0,
        loanTermYears: 30
      })).toBeNull();

      // Negative interest rate
      expect(MortgageCalculatorComponent.calculateMortgagePayment({
        propertyPrice: 400000,
        downPayment: 80000,
        interestRate: -2.5,
        loanTermYears: 30
      })).toBeNull();

      // Zero loan term
      expect(MortgageCalculatorComponent.calculateMortgagePayment({
        propertyPrice: 400000,
        downPayment: 80000,
        interestRate: 5.0,
        loanTermYears: 0
      })).toBeNull();

      // Negative loan term
      expect(MortgageCalculatorComponent.calculateMortgagePayment({
        propertyPrice: 400000,
        downPayment: 80000,
        interestRate: 5.0,
        loanTermYears: -15
      })).toBeNull();
    });
  });

  describe('Property 25: Mortgage calculations show breakdown', () => {
    /**
     * Feature: real-estate-listing-website, Property 25: Mortgage calculations show breakdown
     * Validates: Requirements 7.4
     */
    it('should provide detailed calculation breakdown for all valid parameters', () => {
      fc.assert(
        fc.property(
          fc.record({
            propertyPrice: fc.float({ min: Math.fround(50000), max: Math.fround(5000000), noNaN: true }),
            downPayment: fc.float({ min: Math.fround(0), max: Math.fround(500000), noNaN: true }),
            interestRate: fc.float({ min: Math.fround(0.1), max: Math.fround(20), noNaN: true }),
            loanTermYears: fc.integer({ min: 1, max: 40 })
          }).filter(params => 
            params.downPayment < params.propertyPrice && 
            params.downPayment >= 0 &&
            params.propertyPrice > 0 &&
            params.interestRate > 0 &&
            params.loanTermYears > 0
          ),
          (params: MortgageParameters) => {
            const result = MortgageCalculatorComponent.calculateMortgagePayment(params);
            
            expect(result).not.toBeNull();
            
            if (result) {
              // Should have all breakdown properties
              expect(result.breakdown).toBeDefined();
              expect(result.breakdown.principal).toBeDefined();
              expect(result.breakdown.interest).toBeDefined();
              expect(result.breakdown.monthlyPrincipal).toBeDefined();
              expect(result.breakdown.monthlyInterest).toBeDefined();
              
              // Breakdown values should be positive
              expect(result.breakdown.principal).toBeGreaterThan(0);
              expect(result.breakdown.interest).toBeGreaterThan(0);
              expect(result.breakdown.monthlyPrincipal).toBeGreaterThan(0);
              expect(result.breakdown.monthlyInterest).toBeGreaterThan(0);
              
              // Principal breakdown should match principal amount
              expect(Math.abs(result.breakdown.principal - result.principalAmount)).toBeLessThan(0.01);
              
              // Interest breakdown should match total interest
              expect(Math.abs(result.breakdown.interest - result.totalInterest)).toBeLessThan(0.01);
              
              // Monthly breakdown should sum to monthly payment
              const monthlySum = result.breakdown.monthlyPrincipal + result.breakdown.monthlyInterest;
              expect(Math.abs(monthlySum - result.monthlyPayment)).toBeLessThan(0.01);
              
              // Monthly principal should be principal / number of payments
              const expectedMonthlyPrincipal = result.principalAmount / (params.loanTermYears * 12);
              expect(Math.abs(result.breakdown.monthlyPrincipal - expectedMonthlyPrincipal)).toBeLessThan(0.01);
              
              // Monthly interest should be total interest / number of payments
              const expectedMonthlyInterest = result.totalInterest / (params.loanTermYears * 12);
              expect(Math.abs(result.breakdown.monthlyInterest - expectedMonthlyInterest)).toBeLessThan(0.01);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 26: Calculator pre-fills property prices', () => {
    /**
     * Feature: real-estate-listing-website, Property 26: Calculator pre-fills property prices
     * Validates: Requirements 7.5
     */
    it('should initialize with property price from query parameters', () => {
      fc.assert(
        fc.property(
          fc.float({ min: Math.fround(50000), max: Math.fround(10000000), noNaN: true }),
          (propertyPrice: number) => {
            // Create component instance
            const component = new MortgageCalculatorComponent({
              queryParams: { subscribe: (callback: any) => callback({ price: propertyPrice.toString() }) }
            } as any);
            
            // Initialize component
            component.ngOnInit();
            
            // Should pre-fill property price
            expect(component.mortgageParams.propertyPrice).toBe(propertyPrice);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle invalid or missing price parameters gracefully', () => {
      // Test with no price parameter
      const component1 = new MortgageCalculatorComponent({
        queryParams: { subscribe: (callback: any) => callback({}) }
      } as any);
      component1.ngOnInit();
      expect(component1.mortgageParams.propertyPrice).toBe(0);

      // Test with invalid price parameter
      const component2 = new MortgageCalculatorComponent({
        queryParams: { subscribe: (callback: any) => callback({ price: 'invalid' }) }
      } as any);
      component2.ngOnInit();
      expect(component2.mortgageParams.propertyPrice).toBe(0);

      // Test with negative price parameter
      const component3 = new MortgageCalculatorComponent({
        queryParams: { subscribe: (callback: any) => callback({ price: '-100000' }) }
      } as any);
      component3.ngOnInit();
      expect(component3.mortgageParams.propertyPrice).toBe(0);

      // Test with zero price parameter
      const component4 = new MortgageCalculatorComponent({
        queryParams: { subscribe: (callback: any) => callback({ price: '0' }) }
      } as any);
      component4.ngOnInit();
      expect(component4.mortgageParams.propertyPrice).toBe(0);
    });
  });
});