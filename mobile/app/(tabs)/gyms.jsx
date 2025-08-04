import { useEffect, useState, useRef } from 'react';
import { SafeAreaView, View, Text, Animated, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Header from '../header';
import AvailableGyms from '../../components/home/availableGyms';
import { icons } from '../../constants';

const Gyms = () => {
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true); // Loading state
  const [inputBgColor, setInputBgColor] = useState('transparent');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const scrollY = useRef(new Animated.Value(0)).current;

  // Check token on mount
  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        console.log('Token found on Gyms page:', token);
        setIsAuthenticated(true);
        fetchGyms(); // Fetch gyms after authentication
      } else {
        console.log('No token found on Gyms page');
        router.push('/login'); // Redirect to login if no token is found
      }
    };

    checkToken();
  }, []);

  // Fetch gyms from the backend
  const fetchGyms = async () => {
    try {
      const response = await axios.get('/gyms'); // Replace <your-backend-url> with the backend URL
      setGyms(response.data.gyms); // Assuming `gyms` is the array in the response
      console.log('Fetched gyms:', response.data.gyms);
    } catch (error) {
      console.error('Error fetching gyms:', error);
    } finally {
      setLoading(false);
    }
  };

  // Scroll handler for input background color
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false,
      listener: (event) => {
        const yOffset = event.nativeEvent.contentOffset.y;
        setInputBgColor(yOffset > 10 ? '#fff' : 'transparent');
      },
    }
  );

  // Handle gym press to navigate to gym details
  const handleGymPress = (gymId) => {
    router.push({
      pathname: '/gymDetails',
      query: { id: gymId },
    });
  };

  // If not authenticated, don't render the gyms content
  if (!isAuthenticated) {
    return <View><Text>Loading...</Text></View>;
  }

  // Show loading indicator while fetching gyms
  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#0000ff" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 p-3 pb-0">
      <View>
        <View className="items-center">
          <Header />
        </View>
      </View>

      <Animated.ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: 30 }}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={1}
        decelerationRate={0.99}
      >
        <View className="flex items-center w-full">
          <View className="w-full">
            <Text className="font-semibold mb-[10px] text-lg text-black text-center">
              TOP GYMS AVAILABLE
            </Text>
            {gyms.map((gym) => (
              <TouchableOpacity key={gym.id} onPress={() => handleGymPress(gym.id)}>
                <AvailableGyms containerStyle="w-full" gym={gym} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

export default Gyms;
