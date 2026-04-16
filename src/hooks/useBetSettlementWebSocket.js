import { useEffect } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export function useBetSettlementWebSocket(onMessage) {
  useEffect(() => {
    const socket = new SockJS(`${process.env.REACT_APP_API_URL}/matches/socket`);
    const stompClient = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        stompClient.subscribe('/topic/bets/settled', (message) => {
          if (onMessage) onMessage(message.body);
        });
      },
    });
    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [onMessage]);
} 