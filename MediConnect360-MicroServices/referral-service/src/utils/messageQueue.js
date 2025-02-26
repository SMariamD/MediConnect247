const amqp = require('amqplib');

let connection;
let channel;

const connectQueue = async () => {
  try {
    // Close existing connection if any
    if (connection) {
      await connection.close();
    }

    // Create new connection
    connection = await amqp.connect(process.env.RABBITMQ_URL);
    
    // Handle connection errors and closure
    connection.on('error', (err) => {
      console.error('RabbitMQ connection error:', err);
      setTimeout(connectQueue, 5000);
    });

    connection.on('close', () => {
      console.log('RabbitMQ connection closed. Attempting to reconnect...');
      setTimeout(connectQueue, 5000);
    });

    // Create channel
    channel = await connection.createChannel();
    
    // Setup exchange
    const exchange = 'mediconnect360';
    await channel.assertExchange(exchange, 'topic', { durable: true });
    
    // Assert queues for referral service events
    await channel.assertQueue('referral.creation', { durable: true });
    await channel.assertQueue('referral.status', { durable: true });
    await channel.assertQueue('referral.service', { durable: true });
    
    // Bind queues to exchange
    await channel.bindQueue('referral.creation', exchange, 'referral.created');
    await channel.bindQueue('referral.status', exchange, 'referral.status.updated');
    await channel.bindQueue('referral.service', exchange, 'referral.service.updated');
    
    console.log('Successfully connected to RabbitMQ and setup referral queues');
  } catch (error) {
    console.error('RabbitMQ connection error:', error);
    throw error;
  }
};

const publishEvent = async (eventType, data) => {
  try {
    if (!channel) {
      await connectQueue();
    }

    const exchange = 'mediconnect360';
    const message = {
      eventType,
      data,
      timestamp: new Date(),
      service: 'referral-service'
    };

    channel.publish(
      exchange,
      eventType,
      Buffer.from(JSON.stringify(message)),
      { persistent: true }
    );

    console.log(`Event published: ${eventType}`);
  } catch (error) {
    console.error('Error publishing event:', error);
    throw error;
  }
};

module.exports = {
  connectQueue,
  publishEvent
};
