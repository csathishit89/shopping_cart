import React, { useEffect, useCallback } from 'react';
import {
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';
import styles from './dashboard.styles';
import { API_URL } from '../../redux/const';
import {
  getCategoryDataRespReset,
  getCategoryDataStart,
} from '../../redux/category/category.action';
import {
  selectCategoryResponse,
  selectCategoryResponseData,
} from '../../redux/category/category.selectors';
import { loggedInDetails } from '../../redux/login/login.selectors';

const logoImage = require('../../assets/images/aavinHomeIcon.png');

export default function DashboardScreen({ navigation }) {
  const dispatch = useDispatch();
  const categoryResp = useSelector(selectCategoryResponse);
  const categoryResponseData = useSelector(selectCategoryResponseData);
  const loginData = useSelector(loggedInDetails);

  useEffect(() => {
    const shopId =
      Array.isArray(loginData) && loginData[0]?.ShopID
        ? loginData[0].ShopID
        : 1;
    const DatabaseName =
      Array.isArray(loginData) && loginData[0]?.DatabaseName
        ? loginData[0].DatabaseName
        : 'General';

    dispatch(
      getCategoryDataStart({
        shopID: shopId,
        databaseName: DatabaseName,
      })
    );
  }, [dispatch, loginData]);

  useEffect(() => {
    if (categoryResp !== null) {
      dispatch(getCategoryDataRespReset());
    }
  }, [categoryResp, dispatch]);

  const handleCardPress = useCallback(
    async (item) => {
      const categoryId = String(item.CategoryID);
      try {
        await AsyncStorage.setItem('@selected_category_id', categoryId);
      } catch (error) {
        console.error('Failed to save ID to storage', error);
      }
      navigation.navigate('Products', { categoryId });
    },
    [navigation]
  );

  const onStatsPress = useCallback(() => {
    navigation.navigate('StatsPage');
  }, [navigation]);

  const renderCard = useCallback(
    ({ item }) => (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => handleCardPress(item)}
      >
        <Image
          source={{ uri: `${API_URL}${item.CategoryImage}` }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.titleContainer}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.CategoryName}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [handleCardPress]
  );

  const keyExtractor = useCallback(
    (item, index) =>
      item?.CategoryID != null ? String(item.CategoryID) : `category-${index}`,
    []
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <Image
          source={logoImage}
          style={styles.logoImage}
          resizeMode="contain"
        />

        <TouchableOpacity
          style={styles.rightIconContainer}
          onPress={onStatsPress}
          activeOpacity={0.7}
        >
          <FontAwesome name="bar-chart" size={30} color="#1C7ED6" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={Array.isArray(categoryResponseData) ? categoryResponseData : []}
        renderItem={renderCard}
        keyExtractor={keyExtractor}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}