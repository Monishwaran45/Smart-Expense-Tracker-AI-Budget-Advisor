export enum AlertType {
  NONE = 'none',
  WARNING = 'warning',
  CRITICAL = 'critical',
  PREDICTED_OVERSPENDING = 'predicted_overspending',
}

export interface Alert {
  type: AlertType;
  message: string;
  overage?: number;
  percentage?: number;
}

class AlertService {
  /**
   * Generate alerts based on current spending, predicted spending, and budget
   */
  generateAlerts(
    currentSpending: number,
    budget: number,
    predictedSpending?: number
  ): Alert[] {
    const alerts: Alert[] = [];

    // Check for critical alert: current spending exceeds budget
    if (currentSpending > budget) {
      const overage = currentSpending - budget;
      alerts.push({
        type: AlertType.CRITICAL,
        message: `Critical: You have exceeded your budget by $${overage.toFixed(2)}`,
        overage,
        percentage: (currentSpending / budget) * 100,
      });
    }
    // Check for warning: current spending >= 80% of budget
    else if (currentSpending >= budget * 0.8) {
      const percentage = (currentSpending / budget) * 100;
      alerts.push({
        type: AlertType.WARNING,
        message: `Warning: You have used ${percentage.toFixed(1)}% of your monthly budget`,
        percentage,
      });
    }

    // Check for predicted overspending alert
    if (predictedSpending && predictedSpending > budget) {
      const overage = predictedSpending - budget;
      alerts.push({
        type: AlertType.PREDICTED_OVERSPENDING,
        message: `Alert: Your predicted spending ($${predictedSpending.toFixed(2)}) exceeds your budget by $${overage.toFixed(2)}`,
        overage,
        percentage: (predictedSpending / budget) * 100,
      });
    }

    // If no alerts, return a success message
    if (alerts.length === 0) {
      alerts.push({
        type: AlertType.NONE,
        message: 'You are within your budget',
        percentage: (currentSpending / budget) * 100,
      });
    }

    return alerts;
  }

  /**
   * Calculate overage amount
   */
  calculateOverage(spending: number, budget: number): number {
    if (spending <= budget) {
      return 0;
    }
    return spending - budget;
  }

  /**
   * Check if spending is at warning level (>= 80% of budget)
   */
  isWarningLevel(currentSpending: number, budget: number): boolean {
    return currentSpending >= budget * 0.8 && currentSpending <= budget;
  }

  /**
   * Check if spending exceeds budget
   */
  isCriticalLevel(currentSpending: number, budget: number): boolean {
    return currentSpending > budget;
  }

  /**
   * Check if predicted spending exceeds budget
   */
  isPredictedOverspending(predictedSpending: number, budget: number): boolean {
    return predictedSpending > budget;
  }
}

// Export singleton instance
export default new AlertService();
