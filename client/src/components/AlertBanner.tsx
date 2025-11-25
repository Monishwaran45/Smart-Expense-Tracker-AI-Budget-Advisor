import React from 'react';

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

interface AlertBannerProps {
  alerts: Alert[];
}

const AlertBanner: React.FC<AlertBannerProps> = ({ alerts }) => {
  if (!alerts || alerts.length === 0) {
    return null;
  }

  const getAlertStyles = (type: AlertType): string => {
    switch (type) {
      case AlertType.CRITICAL:
        return 'bg-red-100 border-red-400 text-red-700';
      case AlertType.WARNING:
        return 'bg-yellow-100 border-yellow-400 text-yellow-700';
      case AlertType.PREDICTED_OVERSPENDING:
        return 'bg-orange-100 border-orange-400 text-orange-700';
      case AlertType.NONE:
        return 'bg-green-100 border-green-400 text-green-700';
      default:
        return 'bg-gray-100 border-gray-400 text-gray-700';
    }
  };

  const getAlertIcon = (type: AlertType): string => {
    switch (type) {
      case AlertType.CRITICAL:
        return '🚨';
      case AlertType.WARNING:
        return '⚠️';
      case AlertType.PREDICTED_OVERSPENDING:
        return '📊';
      case AlertType.NONE:
        return '✅';
      default:
        return 'ℹ️';
    }
  };

  return (
    <div className="space-y-3">
      {alerts.map((alert, index) => (
        <div
          key={index}
          className={`border-l-4 p-4 rounded ${getAlertStyles(alert.type)}`}
          role="alert"
        >
          <div className="flex items-start">
            <span className="text-2xl mr-3">{getAlertIcon(alert.type)}</span>
            <div className="flex-1">
              <p className="font-medium">{alert.message}</p>
              {alert.percentage && (
                <p className="text-sm mt-1">
                  Budget usage: {alert.percentage.toFixed(1)}%
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertBanner;
