import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getBalance, addFunds, withdrawFunds, depositWithPaymentMethod, getPaymentMethodsByUserId } from '../services/api';

const BalanceCard = () => {
    const [balance, setBalance] = useState(null);
    const [amount, setAmount] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
    const [showAddFunds, setShowAddFunds] = useState(false);
    const { user, token, isAuthenticated, fetchUserData } = useContext(AuthContext);


    const userIsLoggedIn = isAuthenticated || !!token || !!sessionStorage.getItem('authToken');

    useEffect(() => {
        const loadBalanceData = async () => {
            if (!userIsLoggedIn) {
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                setError('');
                

                if (user && typeof user.balance !== 'undefined') {
                    console.log('Using balance from user object:', user.balance);
                    setBalance(user.balance);
                } else {

                    const userId = user?.id || 'current';
                    const balanceData = await getBalance(userId);
                    setBalance(balanceData.balance || 0);
                }
                
                // Fetch payment methods if user exists
                if (user && user.id) {
                    const methods = await getPaymentMethodsByUserId(user.id);
                    setPaymentMethods(methods || []);
                    
                    if (methods && methods.length > 0) {
                        setSelectedPaymentMethod(methods[0].id);
                    }
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
                setError('Failed to load your account information. Please try again later.');
            } finally {
                setIsLoading(false);
            }
        };

        loadBalanceData();
    }, [user, userIsLoggedIn]);

    const handleAddFunds = async (e) => {
        e.preventDefault();
        
        if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
            setError('Please enter a valid amount');
            return;
        }
        
        try {
            setIsLoading(true);
            setError('');
            setSuccess('');
            
            if (selectedPaymentMethod) {
                await depositWithPaymentMethod(user.id, selectedPaymentMethod, parseFloat(amount));
            } else {
                await addFunds(user.id, parseFloat(amount));
            }
            

            const balanceData = await getBalance(user.id);
            setBalance(balanceData.balance || 0);
            

            fetchUserData();
            
            setSuccess(`Successfully added €${parseFloat(amount).toFixed(2)} to your balance`);
            setAmount('');
            setShowAddFunds(false);
        } catch (error) {
            console.error('Error adding funds:', error);
            setError('Failed to add funds. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!userIsLoggedIn) {
        return (
            <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg">
                Please log in to view your balance.
            </div>
        );
    }
    
    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Your Balance</h3>
                <div className="flex items-center justify-center p-4 bg-gray-50 rounded-xl">
                    <span className="text-lg font-medium text-gray-500">Loading your balance...</span>
                </div>
            </div>
        );
    }
    
    if (!user) {
        return (
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Your Balance</h3>
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg">
                    <p>Unable to retrieve your information. Please refresh the page or log in again.</p>
                    <button 
                        onClick={fetchUserData}
                        className="mt-2 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        Refresh Data
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Your Balance</h3>
                <button 
                    onClick={() => setShowAddFunds(!showAddFunds)}
                    className="bg-betclic-red hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                    {showAddFunds ? 'Cancel' : 'Add Funds'}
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
            
            <div className="flex items-center justify-center p-4 bg-gray-50 rounded-xl mb-4">
                <span className="text-4xl font-bold text-betclic-red">
                    {isLoading ? 'Loading...' : (balance !== null ? `€${balance.toFixed(2)}` : 'Unavailable')}
                </span>
            </div>
            
            {user && (
                <div className="text-center mb-4">
                    <p className="text-gray-600">Welcome, <span className="font-semibold">{user.firstName || (user.names && user.names[0]) || 'User'}</span></p>
                </div>
            )}
            
            {showAddFunds && (
                <form onSubmit={handleAddFunds} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="amount">
                            Amount to Add (€)
                        </label>
                        <input
                            id="amount"
                            type="number"
                            min="5"
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            placeholder="Enter amount"
                            required
                        />
                    </div>
                    
                    {paymentMethods.length > 0 && (
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="paymentMethod">
                                Payment Method
                            </label>
                            <select
                                id="paymentMethod"
                                value={selectedPaymentMethod}
                                onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            >
                                {paymentMethods.map(method => (
                                    <option key={method.id} value={method.id}>
                                        {method.type} - {method.lastFourDigits ? `**** **** **** ${method.lastFourDigits}` : method.description}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                    
                    <button
                        type="submit"
                        className="w-full bg-betclic-red hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition-colors"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Processing...' : 'Add Funds'}
                    </button>
                </form>
            )}
        </div>
    );
};

export default BalanceCard;
