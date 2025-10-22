import { useState } from 'react';
import { DollarSign, Percent, Calendar } from 'lucide-react';

export default function InstallmentCalculator() {
  const [totalAmount, setTotalAmount] = useState('600000');
  const [downPaymentPercent, setDownPaymentPercent] = useState('20');
  const [balloon6Months, setBalloon6Months] = useState('50000');
  const [balloon12Months, setBalloon12Months] = useState('100000');
  const [months, setMonths] = useState('24');
  const [includeInterest, setIncludeInterest] = useState(false);
  const [rate, setRate] = useState('5');

  const total = parseFloat(totalAmount) || 0;
  const downPayPercent = parseFloat(downPaymentPercent) || 0;
  const downPayAmount = (total * downPayPercent) / 100;
  const amountAfterDownPay = total - downPayAmount;
  
  const balloon6 = parseFloat(balloon6Months) || 0;
  const balloon12 = parseFloat(balloon12Months) || 0;
  const totalMonths = parseFloat(months) || 1;
  
  // Count how many years
  const numberOfYears = Math.ceil(totalMonths / 12);
  
  // Calculate total balloon payments (each year has both month 6 and month 12)
  const totalBalloonPayments = (balloon6 + balloon12) * numberOfYears;

  // Calculate remaining months without balloon payments
  const balloonMonthsPerYear = 2; // month 6 and month 12
  const monthsWithoutBalloons = totalMonths - (balloonMonthsPerYear * numberOfYears);

  // Calculate remaining amount after down payment and all balloon payments
  const remainingAmount = amountAfterDownPay - totalBalloonPayments;
  
  // Calculate monthly installment (only for non-balloon months)
  let monthlyPayment = monthsWithoutBalloons > 0 ? remainingAmount / monthsWithoutBalloons : 0;

  if (includeInterest) {
    const monthlyRate = parseFloat(rate) / 100 / 12;
    const n = monthsWithoutBalloons;
    monthlyPayment = (remainingAmount * monthlyRate * Math.pow(1 + monthlyRate, n)) / 
                     (Math.pow(1 + monthlyRate, n) - 1);
  }

  // Generate payment schedule
  const schedule = [];
  for (let i = 1; i <= totalMonths; i++) {
    let payment = monthlyPayment;
    let regularPayment = monthlyPayment;
    let balloon6Payment = 0;
    let balloon12Payment = 0;
    
    // Check if this is month 6 or month 12 of any year
    const isMonth6 = i % 12 === 6;
    const isMonth12 = i % 12 === 0;
    
    // On month 6 and 12, only show balloon payment, no regular payment
    if (isMonth6 && balloon6 > 0) {
      balloon6Payment = balloon6;
      payment = balloon6;
      regularPayment = 0;
    } else if (isMonth12 && balloon12 > 0) {
      balloon12Payment = balloon12;
      payment = balloon12;
      regularPayment = 0;
    }
    
    schedule.push({ 
      month: i, 
      regular: regularPayment.toFixed(2), 
      balloon6: balloon6Payment.toFixed(2),
      balloon12: balloon12Payment.toFixed(2),
      total: payment.toFixed(2) 
    });
  }

  const totalPaid = (monthlyPayment * monthsWithoutBalloons + totalBalloonPayments + downPayAmount).toFixed(2);
  const totalInterest = includeInterest ? (totalPaid - total).toFixed(2) : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Installment Calculator</h1>
          <p className="text-gray-600 mb-8">Calculate installments with down payment and separate 6 & 12 month balloon payments</p>

          {/* Input Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Total Amount */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <DollarSign className="inline mr-2 h-4 w-4" />
                Total Amount (PKR)
              </label>
              <input
                type="text"
                value={totalAmount.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                onChange={(e) => setTotalAmount(e.target.value.replace(/,/g, ''))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter total amount"
              />
            </div>

            {/* Down Payment Percent */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Percent className="inline mr-2 h-4 w-4" />
                Down Payment (%)
              </label>
              <input
                type="number"
                value={downPaymentPercent}
                onChange={(e) => setDownPaymentPercent(e.target.value)}
                step="0.1"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter down payment percentage"
              />
              <p className="text-xs text-gray-600 mt-1">Amount: Rs {Number(downPayAmount).toLocaleString('en-PK', {maximumFractionDigits: 0})}</p>
            </div>

            {/* Time Period */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Calendar className="inline mr-2 h-4 w-4" />
                Time Period (Months)
              </label>
              <input
                type="number"
                value={months}
                onChange={(e) => setMonths(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter months"
              />
            </div>

            {/* 6 Month Balloon Payment */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Big Installment at Month 6 (PKR)
              </label>
              <input
                type="text"
                value={balloon6Months.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                onChange={(e) => setBalloon6Months(e.target.value.replace(/,/g, ''))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter balloon payment"
              />
            </div>

            {/* 12 Month Balloon Payment */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Big Installment at Month 12 (PKR)
              </label>
              <input
                type="text"
                value={balloon12Months.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                onChange={(e) => setBalloon12Months(e.target.value.replace(/,/g, ''))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter balloon payment"
              />
            </div>

            {/* Number of Years Info */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Duration
              </label>
              <div className="px-4 py-3 bg-gray-100 rounded-lg">
                <p className="text-lg font-bold text-gray-800">{numberOfYears} Year{numberOfYears > 1 ? 's' : ''}</p>
                <p className="text-xs text-gray-600">{totalMonths} months total</p>
              </div>
            </div>
          </div>

          {/* Interest Option */}
          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={includeInterest}
                onChange={(e) => setIncludeInterest(e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="ml-3 font-semibold text-gray-700">Include Interest Rate</span>
            </label>

            {includeInterest && (
              <div className="mt-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Percent className="inline mr-2 h-4 w-4" />
                  Annual Interest Rate (%)
                </label>
                <input
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  step="0.1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter rate"
                />
              </div>
            )}
          </div>

          {/* Results Section */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg p-6 text-white mb-6">
            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Amount</p>
                <p className="text-2xl font-bold">Rs {Number(total).toLocaleString('en-PK', {maximumFractionDigits: 0})}</p>
              </div>
              <div className="text-right">
                <p className="text-blue-100 text-sm font-medium">Down Payment ({downPayPercent}%)</p>
                <p className="text-2xl font-bold">Rs {Number(downPayAmount).toLocaleString('en-PK', {maximumFractionDigits: 0})}</p>
              </div>
            </div>
            
            {/* Row 2 */}
            <div className="grid grid-cols-1 mb-4">
              <div className="text-center">
                <p className="text-blue-100 text-sm font-medium">Remaining Amount</p>
                <p className="text-2xl font-bold">Rs {Number(amountAfterDownPay).toLocaleString('en-PK', {maximumFractionDigits: 0})}</p>
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-blue-100 text-sm font-medium">Monthly Installment</p>
                <p className="text-2xl font-bold">Rs {Number(monthlyPayment).toLocaleString('en-PK', {maximumFractionDigits: 0})}</p>
              </div>
              {balloon6 === balloon12 ? (
                <div className="text-right">
                  <p className="text-blue-100 text-sm font-medium">Big Installment</p>
                  <p className="text-2xl font-bold">Rs {Number(balloon6).toLocaleString('en-PK', {maximumFractionDigits: 0})}</p>
                  <p className="text-blue-100 text-sm mt-1">(Month 6 & 12)</p>
                </div>
              ) : (
                <div className="text-right">
                  <p className="text-blue-100 text-sm font-medium">Big Installment (Month 6)</p>
                  <p className="text-2xl font-bold">Rs {Number(balloon6).toLocaleString('en-PK', {maximumFractionDigits: 0})}</p>
                  <p className="text-blue-100 text-sm font-medium mt-2">Big Installment (Month 12)</p>
                  <p className="text-2xl font-bold">Rs {Number(balloon12).toLocaleString('en-PK', {maximumFractionDigits: 0})}</p>
                </div>
              )}
            </div>

            {/* Row 4 - Duration */}
            <div className="grid grid-cols-1">
              <div>
                <p className="text-blue-100 text-sm font-medium">Duration</p>
                <p className="text-2xl font-bold">{totalMonths} Months ({numberOfYears} Year{numberOfYears > 1 ? 's' : ''})</p>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-700">
                <span>Total Amount:</span>
                <span className="font-semibold">Rs {Number(total).toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-gray-700 bg-green-50 p-2 rounded">
                <span>Down Payment ({downPayPercent}%):</span>
                <span className="font-semibold text-green-700">Rs {Number(downPayAmount).toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-gray-700 bg-blue-50 p-2 rounded">
                <span>Remaining After Down Payment:</span>
                <span className="font-semibold text-blue-700">Rs {Number(amountAfterDownPay).toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Balloon at Month 6 (Each Year):</span>
                <span className="font-semibold">Rs {Number(balloon6).toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Balloon at Month 12 (Each Year):</span>
                <span className="font-semibold">Rs {Number(balloon12).toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Total Balloon Payments ({numberOfYears} years):</span>
                <span className="font-semibold">Rs {Number(totalBalloonPayments).toLocaleString('en-PK')}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Remaining After Balloons:</span>
                <span className="font-semibold">Rs {Number(remainingAmount).toLocaleString('en-PK')}</span>
              </div>
              {includeInterest && (
                <div className="flex justify-between text-gray-700">
                  <span>Interest Rate:</span>
                  <span className="font-semibold">{rate}% per annum</span>
                </div>
              )}
              <div className="border-t border-gray-300 pt-3 mt-3 flex justify-between text-gray-900 font-bold text-base">
                <span>Regular Monthly Payment:</span>
                <span>Rs {Number(monthlyPayment).toLocaleString('en-PK', {maximumFractionDigits: 0})}</span>
              </div>
            </div>
          </div>

          {/* Payment Schedule */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Payment Schedule</h2>
            
            {/* Group by years */}
            {Array.from({ length: numberOfYears }).map((_, yearIdx) => {
              const yearNumber = yearIdx + 1;
              const yearStart = yearIdx * 12;
              const yearEnd = Math.min(yearStart + 12, schedule.length);
              const yearMonths = schedule.slice(yearStart, yearEnd);
              
              return (
                <div key={yearIdx} className="mb-6">
                  {/* Year Header */}
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg px-4 py-3">
                    <h3 className="text-lg font-bold">Year {yearNumber} (Months {yearStart + 1}-{yearEnd})</h3>
                  </div>
                  
                  {/* Year Table */}
                  <div className="overflow-x-auto border border-t-0 border-gray-300 rounded-b-lg">
                    <table className="w-full text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-gray-200 border-b border-gray-300">
                          <th className="text-left py-2 px-3 font-semibold">Month</th>
                          <th className="text-right py-2 px-3 font-semibold">Regular</th>
                          <th className="text-right py-2 px-3 font-semibold">Month 6 Balloon</th>
                          <th className="text-right py-2 px-3 font-semibold">Month 12 Balloon</th>
                          <th className="text-right py-2 px-3 font-semibold">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {yearMonths.map((row, idx) => {
                          const monthInYear = idx + 1;
                          let rowClass = 'border-b border-gray-200';
                          let label = '';
                          
                          // Highlight month 6 and month 12 of each year
                          if (monthInYear === 6) {
                            rowClass = 'bg-orange-100 border-b border-orange-300 font-semibold';
                            label = ' (Mid-Year)';
                          } else if (monthInYear === 12) {
                            rowClass = 'bg-red-100 border-b border-red-300 font-semibold';
                            label = ' (Year End)';
                          }
                          
                          return (
                            <tr key={idx} className={rowClass}>
                              <td className="py-3 px-3 font-medium">{monthInYear}{label}</td>
                              <td className="text-right py-3 px-3">{parseFloat(row.regular) > 0 ? `Rs ${Number(row.regular).toLocaleString('en-PK', {maximumFractionDigits: 0})}` : '-'}</td>
                              <td className={`text-right py-3 px-3 font-semibold ${parseFloat(row.balloon6) > 0 ? 'text-orange-600' : ''}`}>
                                {parseFloat(row.balloon6) > 0 ? `Rs ${Number(row.balloon6).toLocaleString('en-PK', {maximumFractionDigits: 0})}` : '-'}
                              </td>
                              <td className={`text-right py-3 px-3 font-semibold ${parseFloat(row.balloon12) > 0 ? 'text-red-600' : ''}`}>
                                {parseFloat(row.balloon12) > 0 ? `Rs ${Number(row.balloon12).toLocaleString('en-PK', {maximumFractionDigits: 0})}` : '-'}
                              </td>
                              <td className="text-right py-3 px-3 font-bold">{parseFloat(row.balloon6) > 0 ? `Rs ${Number(row.balloon6).toLocaleString('en-PK', {maximumFractionDigits: 0})}` : parseFloat(row.balloon12) > 0 ? `Rs ${Number(row.balloon12).toLocaleString('en-PK', {maximumFractionDigits: 0})}` : `Rs ${Number(row.regular).toLocaleString('en-PK', {maximumFractionDigits: 0})}`}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
            
            {/* Legend */}
            <div className="mt-6 p-4 bg-white border border-gray-300 rounded-lg space-y-2 text-xs">
              <p className="font-semibold text-gray-800 mb-3">Color Legend:</p>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-orange-100 border-2 border-orange-300"></div>
                <span>Month 6 (Mid-Year) - Balloon Payment</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-red-100 border-2 border-red-300"></div>
                <span>Month 12 (Year End) - Balloon Payment</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}