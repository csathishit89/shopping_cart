import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Image,
  KeyboardAvoidingView,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { StackActions } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import Spinner from 'react-native-loading-spinner-overlay';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Code from '../../constants/ColorCodes';
import styles from '../general-styles/general-styles';
import { alertModel } from '../alert-component/alert-component.screen';
import subStyles from './login.styles';
import {
  loggedInDetails,
  selectUserLogin,
  selectDecodeLoginRespone,
} from '../../redux/login/login.selectors';
import {
  userLoginStart,
  addPersistDataStart,
  loginResponseResetStart,
} from '../../redux/login/login.action';

const LoginScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const loginData = useSelector(loggedInDetails);
  const loginResponse = useSelector(selectUserLogin);
  const decodedResp = useSelector(selectDecodeLoginRespone);

  const [isLoading, setLoginSpinner] = useState(false);
  const [loginCredentials, setUserCredentils] = useState({
    phoneNumber: '',
    loginPassword: '',
    passwordIcon: 'eye-off',
    security: true,
    isShowCompanyModel: false,
  });

  const { phoneNumber, loginPassword, passwordIcon, security } = loginCredentials;

  // 1. Only navigate to Home if already logged in (never replace 'Login' with 'Login')
  useEffect(() => {
    const isLoggedIn = Boolean(
      Array.isArray(loginData) &&
        loginData.length > 0 &&
        loginData[0]?.IsLoginDone
    );

    if (isLoggedIn) {
      navigation.dispatch(StackActions.replace('Home'));
    }
  }, [loginData, navigation]);

  // 2. Handle login API response
  useEffect(() => {
    if (loginResponse !== null) {
      if (loginResponse.statusCode === '01') {
        if (Array.isArray(decodedResp) && decodedResp.length > 1) {
          setUserCredentils((prev) => ({
            ...prev,
            isShowCompanyModel: true,
          }));
        } else if (Array.isArray(decodedResp) && decodedResp.length === 1) {
          loginNav(decodedResp[0]);
        }
      } else if (loginResponse.statusCode === '100') {
        alertModel('Invalid Phone Number/Password');
      }
      setLoginSpinner(false);
      dispatch(loginResponseResetStart());
    }
  }, [loginResponse, decodedResp, dispatch]);

  // 3. Clone object instead of mutating Redux state; let the loginData effect handle navigation
  const loginNav = (loginResp) => {
    const updatedResp = { ...loginResp, IsLoginDone: true };
    dispatch(addPersistDataStart([updatedResp]));
  };

  const onUserLogin = () => {
    if (phoneNumber.trim() === '') {
      alertModel('Enter the Phone Number');
    } else if (phoneNumber.length < 10) {
      alertModel('Please, check the Phone Number');
    } else if (loginPassword === '') {
      alertModel('Enter the password');
    } else {
      setLoginSpinner(true);
      dispatch(userLoginStart(loginCredentials));
    }
  };

  const onEyePress = () => {
    setUserCredentils((prev) => ({
      ...prev,
      security: !prev.security,
      passwordIcon: prev.security ? 'eye' : 'eye-off',
    }));
  };

  return (
    <SafeAreaView style={styles.mainContainer}>
      <KeyboardAvoidingView
        style={styles.mainContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollFlex}>
          <View style={subStyles.loginMainConatiner}>
            <View style={subStyles.imageConatiner}>
              <Image
                style={subStyles.logoImage}
                source={require('../../assets/images/aavinHomeIcon.png')}
              />
            </View>

            <View style={subStyles.textInputConatiner}>
              
              <View style={[subStyles.textInputMainContainer, subStyles.bottomMargin]}>
                <Ionicons
                  style={subStyles.iconPadding}
                  size={40}
                  name="person-circle"
                  color={Code.primary}
                />

                <View style={subStyles.otpBoxesWrapper}>
                  {/* 10 visual underscore slots */}
                  <View style={subStyles.slotsRow} pointerEvents="none">
                    {Array.from({ length: 10 }).map((_, index) => {
                      const digit = phoneNumber?.[index] || "";
                      const isActive = index === phoneNumber?.length;

                      return (
                        <View
                          key={index}
                          style={[
                            subStyles.underscoreSlot,
                            digit ? subStyles.filledSlot : null,
                            isActive ? subStyles.activeSlot : null,
                          ]}
                        >
                          <Text style={subStyles.digitText}>{digit}</Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Actual input handling numeric entry, paste, and focus */}
                  <TextInput
                    style={subStyles.hiddenOverlayInput}
                    maxLength={10}
                    keyboardType="number-pad"
                    value={phoneNumber}
                    onChangeText={(value) => {
                      const numericOnly = value.replace(/[^0-9]/g, "");
                      setUserCredentils((prev) => ({ ...prev, phoneNumber: numericOnly }));
                    }}
                  />
                </View>
              </View>

              <View style={subStyles.textInputMainContainer}>
                <MaterialCommunityIcons
                  style={subStyles.iconPadding}
                  size={38}
                  name="lock"
                  color={Code.primary}
                />

                <View style={subStyles.otpBoxesWrapper}>
                  {/* 6 visual underscore slots */}
                  <View style={subStyles.slotsRow} pointerEvents="none">
                    {Array.from({ length: 6 }).map((_, index) => {
                      const char = loginPassword?.[index] || "";
                      const displayChar = char ? (security ? "•" : char) : "";
                      const isActive = index === loginPassword?.length;

                      return (
                        <View
                          key={index}
                          style={[
                            subStyles.underscoreSlot,
                            char ? subStyles.filledSlot : null,
                            isActive ? subStyles.activeSlot : null,
                          ]}
                        >
                          <Text style={subStyles.digitText}>{displayChar}</Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Actual input handling numeric entry, paste, and focus */}
                  <TextInput
                    style={subStyles.hiddenOverlayInput}
                    secureTextEntry={security}
                    maxLength={6}
                    keyboardType="number-pad"
                    value={loginPassword}
                    onChangeText={(value) => {
                      const numericOnly = value.replace(/[^0-9]/g, "");
                      setUserCredentils((prev) => ({ ...prev, loginPassword: numericOnly }));
                    }}
                  />
                </View>

                <Ionicons
                  style={subStyles.iconPadding}
                  size={30}
                  name={passwordIcon}
                  color={Code.primary}
                  onPress={onEyePress}
                />
              </View>
            </View>

            <View style={subStyles.bottomContainer}>
              <TouchableOpacity
                style={styles.buttonContainer}
                onPress={onUserLogin}
              >
                <Text style={styles.btnText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Spinner
        visible={isLoading}
        textContent="Loading..."
        textStyle={styles.loadingText}
        color={Code.primary_medium}
        animation="slide"
      />
    </SafeAreaView>
  );
};

export default LoginScreen;