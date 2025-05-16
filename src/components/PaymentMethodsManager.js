import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getPaymentMethodsByUserId, createPaymentMethod } from '../services/api';

const PaymentMethodsManager = () => {
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const { user, token } = useContext(AuthContext);
    
    // Check if user is authenticated by verifying both the token and sessionStorage
    const userIsLoggedIn = !!token || !!sessionStorage.getItem('authToken');

    // Form state
    const [type, setType] = useState('CREDIT_CARD');
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cvv, setCvv] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        fetchPaymentMethods();
    }, [user, userIsLoggedIn]);

    const fetchPaymentMethods = async () => {
        if (!userIsLoggedIn) {
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError('');
            setSuccess('');
            // If user object is available, use the ID, otherwise use a placeholder
            const userId = user?.id || 'current';
            const methods = await getPaymentMethodsByUserId(userId);
            setPaymentMethods(methods || []);
        } catch (error) {
            console.error('Error fetching payment methods:', error);
            setError('Failed to load payment methods. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (type === 'CREDIT_CARD' && (!cardNumber || !cardHolder || !expiryDate || !cvv)) {
            setError('All fields are required for credit card');
            return;
        }
        
        if (type === 'OTHER' && !description) {
            setError('Description is required for other payment methods');
            return;
        }
        
        try {
            setIsLoading(true);
            setError('');
            setSuccess('');
            
            const paymentMethodData = {
                userId: user.id,
                type: type,
                lastFourDigits: type === 'CREDIT_CARD' ? cardNumber.slice(-4) : null,
                description: type === 'CREDIT_CARD' 
                    ? `${cardHolder} - Expires: ${expiryDate}` 
                    : description
            };
            
            // In a real app, you would securely handle the full card details
            // For this demo, we're only storing the last 4 digits
            
            await createPaymentMethod(paymentMethodData);
            await fetchPaymentMethods();
            
            setSuccess('Payment method added successfully');
            resetForm();
            setShowAddForm(false);
        } catch (error) {
            console.error('Error adding payment method:', error);
            setError('Failed to add payment method. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const resetForm = () => {
        setType('CREDIT_CARD');
        setCardNumber('');
        setCardHolder('');
        setExpiryDate('');
        setCvv('');
        setDescription('');
    };

    if (!userIsLoggedIn) {
        return (
            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg">
                Please log in to manage payment methods.
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Payment Methods</h3>
                <button 
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="bg-betclic-red hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    {showAddForm ? 'Cancel' : 'Add New'}
                </button>
            </div>
            
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
                    {error}
                </div>
            )}
            
            {success && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
                    {success}
                </div>
            )}
            
            {isLoading && !showAddForm ? (
                <div className="flex justify-center items-center h-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-betclic-red"></div>
                </div>
            ) : (
                <>
                    {paymentMethods.length === 0 && !showAddForm ? (
                        <div className="text-center py-4 text-gray-500">
                            No payment methods found. Add one to get started.
                        </div>
                    ) : (
                        <div className="space-y-3 mb-4">
                            {paymentMethods.map(method => (
                                <div key={method.id} className="border rounded-lg p-3 flex justify-between items-center">
                                    <div>
                                        <div className="font-medium">{method.type}</div>
                                        {method.lastFourDigits ? (
                                            <div className="text-sm text-gray-600">**** **** **** {method.lastFourDigits}</div>
                                        ) : (
                                            <div className="text-sm text-gray-600">{method.description}</div>
                                        )}
                                    </div>
                                    <div className="text-xs px-2 py-1 bg-gray-200 rounded-full">
                                        {method.type === 'CREDIT_CARD' ? 'Card' : 'Other'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
            
            {showAddForm && (
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="type">
                            Payment Type
                        </label>
                        <select
                            id="type"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        >
                            <option value="CREDIT_CARD">Credit Card</option>
                            <option value="PAYPAL">PayPal</option>
                            <option value="BANK_TRANSFER">Bank Transfer</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                    
                    {type === 'CREDIT_CARD' ? (
                        <>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="cardNumber">
                                    Card Number
                                </label>
                                <input
                                    id="cardNumber"
                                    type="text"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    placeholder="1234 5678 9012 3456"
                                    maxLength={19}
                                    required
                                />
                            </div>
                            
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="cardHolder">
                                    Card Holder
                                </label>
                                <input
                                    id="cardHolder"
                                    type="text"
                                    value={cardHolder}
                                    onChange={(e) => setCardHolder(e.target.value)}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    placeholder="John Doe"
                                    required
                                />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="expiryDate">
                                        Expiry Date
                                    </label>
                                    <input
                                        id="expiryDate"
                                        type="text"
                                        value={expiryDate}
                                        onChange={(e) => setExpiryDate(e.target.value)}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        placeholder="MM/YY"
                                        maxLength={5}
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="cvv">
                                        CVV
                                    </label>
                                    <input
                                        id="cvv"
                                        type="text"
                                        value={cvv}
                                        onChange={(e) => setCvv(e.target.value)}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                        placeholder="123"
                                        maxLength={4}
                                        required
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
                                Description
                            </label>
                            <input
                                id="description"
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                placeholder="Enter description"
                                required
                            />
                        </div>
                    )}
                    
                    <div className="flex justify-end space-x-2">
                        <button
                            type="button"
                            onClick={() => {
                                resetForm();
                                setShowAddForm(false);
                            }}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-betclic-red hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default PaymentMethodsManager;
