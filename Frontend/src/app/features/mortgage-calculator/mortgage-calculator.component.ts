import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

export interface MortgageCalculation {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  principalAmount: number;
  breakdown: {
    principal: number;
    interest: number;
    monthlyPrincipal: number;
    monthlyInterest: number;
  };
}

export interface MortgageParameters {
  propertyPrice: number;
  downPayment: number;
  interestRate: number;
  loanTermYears: number;
}

@Component({
  selector: 'app-mortgage-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="calculator-container">
      <div class="calculator-header">
        <h1>Mortgage Calculator</h1>
        <p>Calculate your estimated monthly mortgage payments and see the breakdown of costs.</p>
      </div>

      <div class="calculator-content">
        <div class="input-section">
          <h2>Loan Details</h2>
          
          <div class="form-group">
            <label for="propertyPrice">Property Price *</label>
            <div class="input-wrapper">
              <span class="currency-symbol">$</span>
              <input 
                type="number" 
                id="propertyPrice"
                name="propertyPrice"
                [(ngModel)]="mortgageParams.propertyPrice"
                (input)="onInputChange()"
                min="0"
                step="1000"
                class="form-control"
                placeholder="500000"
                required
              />
            </div>
            <div class="validation-error" *ngIf="validationErrors['propertyPrice']">
              {{ validationErrors['propertyPrice'] }}
            </div>
          </div>

          <div class="form-group">
            <label for="downPayment">Down Payment *</label>
            <div class="input-wrapper">
              <span class="currency-symbol">$</span>
              <input 
                type="number" 
                id="downPayment"
                name="downPayment"
                [(ngModel)]="mortgageParams.downPayment"
                (input)="onInputChange()"
                min="0"
                step="1000"
                class="form-control"
                placeholder="100000"
                required
              />
            </div>
            <div class="input-info">
              <span *ngIf="mortgageParams.propertyPrice > 0 && mortgageParams.downPayment > 0">
                {{ getDownPaymentPercentage() }}% of property price
              </span>
            </div>
            <div class="validation-error" *ngIf="validationErrors['downPayment']">
              {{ validationErrors['downPayment'] }}
            </div>
          </div>

          <div class="form-group">
            <label for="interestRate">Annual Interest Rate *</label>
            <div class="input-wrapper">
              <input 
                type="number" 
                id="interestRate"
                name="interestRate"
                [(ngModel)]="mortgageParams.interestRate"
                (input)="onInputChange()"
                min="0"
                max="30"
                step="0.01"
                class="form-control"
                placeholder="6.5"
                required
              />
              <span class="percentage-symbol">%</span>
            </div>
            <div class="validation-error" *ngIf="validationErrors['interestRate']">
              {{ validationErrors['interestRate'] }}
            </div>
          </div>

          <div class="form-group">
            <label for="loanTermYears">Loan Term *</label>
            <div class="input-wrapper">
              <input 
                type="number" 
                id="loanTermYears"
                name="loanTermYears"
                [(ngModel)]="mortgageParams.loanTermYears"
                (input)="onInputChange()"
                min="1"
                max="50"
                step="1"
                class="form-control"
                placeholder="30"
                required
              />
              <span class="unit-symbol">years</span>
            </div>
            <div class="validation-error" *ngIf="validationErrors['loanTermYears']">
              {{ validationErrors['loanTermYears'] }}
            </div>
          </div>

          <button 
            type="button" 
            class="calculate-button"
            (click)="calculateMortgage()"
            [disabled]="!isFormValid()"
          >
            Calculate Mortgage
          </button>
        </div>

        <div class="results-section" *ngIf="calculation">
          <h2>Calculation Results</h2>
          
          <div class="result-card main-result">
            <div class="result-label">Monthly Payment</div>
            <div class="result-value primary">{{ calculation.monthlyPayment | currency:'USD':'symbol':'1.2-2' }}</div>
          </div>

          <div class="breakdown-grid">
            <div class="result-card">
              <div class="result-label">Principal Amount</div>
              <div class="result-value">{{ calculation.principalAmount | currency:'USD':'symbol':'1.2-2' }}</div>
            </div>
            
            <div class="result-card">
              <div class="result-label">Total Payment</div>
              <div class="result-value">{{ calculation.totalPayment | currency:'USD':'symbol':'1.2-2' }}</div>
            </div>
            
            <div class="result-card">
              <div class="result-label">Total Interest</div>
              <div class="result-value">{{ calculation.totalInterest | currency:'USD':'symbol':'1.2-2' }}</div>
            </div>
          </div>

          <div class="breakdown-section">
            <h3>Monthly Payment Breakdown</h3>
            <div class="breakdown-details">
              <div class="breakdown-item">
                <span class="breakdown-label">Monthly Principal:</span>
                <span class="breakdown-value">{{ calculation.breakdown.monthlyPrincipal | currency:'USD':'symbol':'1.2-2' }}</span>
              </div>
              <div class="breakdown-item">
                <span class="breakdown-label">Monthly Interest:</span>
                <span class="breakdown-value">{{ calculation.breakdown.monthlyInterest | currency:'USD':'symbol':'1.2-2' }}</span>
              </div>
            </div>
          </div>

          <div class="chart-section">
            <h3>Payment Distribution</h3>
            <div class="payment-chart">
              <div class="chart-bar">
                <div 
                  class="chart-segment principal"
                  [style.width.%]="getPrincipalPercentage()"
                  title="Principal: {{ getPrincipalPercentage() | number:'1.1-1' }}%"
                ></div>
                <div 
                  class="chart-segment interest"
                  [style.width.%]="getInterestPercentage()"
                  title="Interest: {{ getInterestPercentage() | number:'1.1-1' }}%"
                ></div>
              </div>
              <div class="chart-legend">
                <div class="legend-item">
                  <div class="legend-color principal"></div>
                  <span>Principal ({{ getPrincipalPercentage() | number:'1.1-1' }}%)</span>
                </div>
                <div class="legend-item">
                  <div class="legend-color interest"></div>
                  <span>Interest ({{ getInterestPercentage() | number:'1.1-1' }}%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="validation-summary" *ngIf="hasValidationErrors()">
          <h3>Please correct the following errors:</h3>
          <ul>
            <li *ngFor="let error of getValidationErrorsList()">{{ error }}</li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .calculator-container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 20px;
    }

    .calculator-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .calculator-header h1 {
      margin: 0 0 12px 0;
      font-size: 32px;
      font-weight: 700;
      color: #333;
    }

    .calculator-header p {
      margin: 0;
      font-size: 16px;
      color: #666;
    }

    .calculator-content {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
    }

    .input-section,
    .results-section {
      background: white;
      border: 1px solid #dee2e6;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .input-section h2,
    .results-section h2 {
      margin: 0 0 24px 0;
      font-size: 20px;
      font-weight: 600;
      color: #333;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 6px;
      font-size: 14px;
      font-weight: 500;
      color: #333;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .currency-symbol,
    .percentage-symbol,
    .unit-symbol {
      position: absolute;
      font-size: 14px;
      color: #666;
      font-weight: 500;
    }

    .currency-symbol {
      left: 12px;
    }

    .percentage-symbol,
    .unit-symbol {
      right: 12px;
    }

    .form-control {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      font-size: 14px;
      transition: border-color 0.2s ease;
      box-sizing: border-box;
    }

    .currency-symbol + .form-control {
      padding-left: 32px;
    }

    .form-control + .percentage-symbol,
    .form-control + .unit-symbol {
      padding-right: 32px;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
    }

    .input-info {
      margin-top: 4px;
      font-size: 12px;
      color: #666;
    }

    .validation-error {
      margin-top: 4px;
      font-size: 12px;
      color: #dc3545;
    }

    .calculate-button {
      width: 100%;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 14px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s ease;
      margin-top: 8px;
    }

    .calculate-button:hover:not(:disabled) {
      background: #0056b3;
    }

    .calculate-button:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }

    .result-card {
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      padding: 16px;
      text-align: center;
    }

    .main-result {
      margin-bottom: 20px;
      background: #e7f3ff;
      border-color: #007bff;
    }

    .result-label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      font-weight: 500;
      margin-bottom: 4px;
    }

    .result-value {
      font-size: 18px;
      font-weight: 700;
      color: #333;
    }

    .result-value.primary {
      font-size: 24px;
      color: #007bff;
    }

    .breakdown-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      margin-bottom: 24px;
    }

    .breakdown-section {
      margin-bottom: 24px;
    }

    .breakdown-section h3 {
      margin: 0 0 12px 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .breakdown-details {
      background: #f8f9fa;
      border-radius: 6px;
      padding: 16px;
    }

    .breakdown-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .breakdown-item:last-child {
      margin-bottom: 0;
    }

    .breakdown-label {
      font-size: 14px;
      color: #666;
    }

    .breakdown-value {
      font-size: 14px;
      font-weight: 600;
      color: #333;
    }

    .chart-section h3 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .payment-chart {
      background: #f8f9fa;
      border-radius: 6px;
      padding: 16px;
    }

    .chart-bar {
      height: 24px;
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      margin-bottom: 12px;
      border: 1px solid #dee2e6;
    }

    .chart-segment {
      height: 100%;
      transition: width 0.3s ease;
    }

    .chart-segment.principal {
      background: #28a745;
    }

    .chart-segment.interest {
      background: #dc3545;
    }

    .chart-legend {
      display: flex;
      gap: 16px;
      justify-content: center;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: #666;
    }

    .legend-color {
      width: 12px;
      height: 12px;
      border-radius: 2px;
    }

    .legend-color.principal {
      background: #28a745;
    }

    .legend-color.interest {
      background: #dc3545;
    }

    .validation-summary {
      grid-column: 1 / -1;
      background: #f8d7da;
      border: 1px solid #f5c6cb;
      border-radius: 6px;
      padding: 16px;
      margin-top: 20px;
    }

    .validation-summary h3 {
      margin: 0 0 8px 0;
      font-size: 14px;
      font-weight: 600;
      color: #721c24;
    }

    .validation-summary ul {
      margin: 0;
      padding-left: 20px;
      color: #721c24;
      font-size: 14px;
    }

    @media (max-width: 768px) {
      .calculator-container {
        padding: 16px;
      }

      .calculator-content {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .calculator-header h1 {
        font-size: 24px;
      }

      .breakdown-grid {
        grid-template-columns: 1fr;
      }

      .chart-legend {
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }
    }
  `]
})
export class MortgageCalculatorComponent implements OnInit {
  mortgageParams: MortgageParameters = {
    propertyPrice: 0,
    downPayment: 0,
    interestRate: 0,
    loanTermYears: 30
  };

  calculation: MortgageCalculation | null = null;
  
  validationErrors: { [key: string]: string } = {};

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    // Check if property price was passed as query parameter
    this.route.queryParams.subscribe(params => {
      if (params['price']) {
        const price = parseFloat(params['price']);
        if (!isNaN(price) && price > 0) {
          this.mortgageParams.propertyPrice = price;
          this.onInputChange();
        }
      }
    });
  }

  onInputChange(): void {
    this.validateInputs();
    if (this.isFormValid()) {
      this.calculateMortgage();
    } else {
      this.calculation = null;
    }
  }

  validateInputs(): void {
    this.validationErrors = {};

    // Property price validation
    if (!this.mortgageParams.propertyPrice || this.mortgageParams.propertyPrice <= 0) {
      this.validationErrors['propertyPrice'] = 'Property price must be greater than 0';
    } else if (this.mortgageParams.propertyPrice > 100000000) {
      this.validationErrors['propertyPrice'] = 'Property price seems unreasonably high';
    }

    // Down payment validation
    if (!this.mortgageParams.downPayment || this.mortgageParams.downPayment < 0) {
      this.validationErrors['downPayment'] = 'Down payment must be 0 or greater';
    } else if (this.mortgageParams.downPayment >= this.mortgageParams.propertyPrice) {
      this.validationErrors['downPayment'] = 'Down payment must be less than property price';
    }

    // Interest rate validation
    if (!this.mortgageParams.interestRate || this.mortgageParams.interestRate <= 0) {
      this.validationErrors['interestRate'] = 'Interest rate must be greater than 0';
    } else if (this.mortgageParams.interestRate > 30) {
      this.validationErrors['interestRate'] = 'Interest rate seems unreasonably high';
    }

    // Loan term validation
    if (!this.mortgageParams.loanTermYears || this.mortgageParams.loanTermYears <= 0) {
      this.validationErrors['loanTermYears'] = 'Loan term must be greater than 0';
    } else if (this.mortgageParams.loanTermYears > 50) {
      this.validationErrors['loanTermYears'] = 'Loan term cannot exceed 50 years';
    }
  }

  isFormValid(): boolean {
    return Object.keys(this.validationErrors).length === 0 &&
           this.mortgageParams.propertyPrice > 0 &&
           this.mortgageParams.downPayment >= 0 &&
           this.mortgageParams.interestRate > 0 &&
           this.mortgageParams.loanTermYears > 0;
  }

  calculateMortgage(): void {
    if (!this.isFormValid()) {
      return;
    }

    const principal = this.mortgageParams.propertyPrice - this.mortgageParams.downPayment;
    const monthlyRate = this.mortgageParams.interestRate / 100 / 12;
    const numberOfPayments = this.mortgageParams.loanTermYears * 12;

    // Calculate monthly payment using standard mortgage formula
    const monthlyPayment = principal * 
      (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

    const totalPayment = monthlyPayment * numberOfPayments;
    const totalInterest = totalPayment - principal;

    this.calculation = {
      monthlyPayment: monthlyPayment,
      totalPayment: totalPayment,
      totalInterest: totalInterest,
      principalAmount: principal,
      breakdown: {
        principal: principal,
        interest: totalInterest,
        monthlyPrincipal: principal / numberOfPayments,
        monthlyInterest: totalInterest / numberOfPayments
      }
    };
  }

  getDownPaymentPercentage(): number {
    if (this.mortgageParams.propertyPrice <= 0) return 0;
    return (this.mortgageParams.downPayment / this.mortgageParams.propertyPrice) * 100;
  }

  getPrincipalPercentage(): number {
    if (!this.calculation) return 0;
    return (this.calculation.principalAmount / this.calculation.totalPayment) * 100;
  }

  getInterestPercentage(): number {
    if (!this.calculation) return 0;
    return (this.calculation.totalInterest / this.calculation.totalPayment) * 100;
  }

  hasValidationErrors(): boolean {
    return Object.keys(this.validationErrors).length > 0;
  }

  getValidationErrorsList(): string[] {
    return Object.values(this.validationErrors);
  }

  // Static method for testing - calculates mortgage payment
  static calculateMortgagePayment(params: MortgageParameters): MortgageCalculation | null {
    // Validation
    if (params.propertyPrice <= 0 || 
        params.downPayment < 0 || 
        params.downPayment >= params.propertyPrice ||
        params.interestRate <= 0 || 
        params.loanTermYears <= 0) {
      return null;
    }

    const principal = params.propertyPrice - params.downPayment;
    const monthlyRate = params.interestRate / 100 / 12;
    const numberOfPayments = params.loanTermYears * 12;

    // Calculate monthly payment using standard mortgage formula
    const monthlyPayment = principal * 
      (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
      (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

    const totalPayment = monthlyPayment * numberOfPayments;
    const totalInterest = totalPayment - principal;

    return {
      monthlyPayment: monthlyPayment,
      totalPayment: totalPayment,
      totalInterest: totalInterest,
      principalAmount: principal,
      breakdown: {
        principal: principal,
        interest: totalInterest,
        monthlyPrincipal: principal / numberOfPayments,
        monthlyInterest: totalInterest / numberOfPayments
      }
    };
  }
}