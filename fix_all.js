const fs = require('fs');

// 1. Update AppNavigator
let nav = fs.readFileSync('src/navigation/AppNavigator.js', 'utf8');
if (!nav.includes('CasesDashboardScreen')) {
    nav = nav.replace(
        "import AdminDashboardScreen from '../screens/AdminDashboardScreen';",
        "import AdminDashboardScreen from '../screens/AdminDashboardScreen';\nimport CasesDashboardScreen from '../screens/CasesDashboardScreen';"
    );
    nav = nav.replace(
        '<Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />',
        '<Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />\n        <Stack.Screen name="CasesDashboard" component={CasesDashboardScreen} />'
    );
    fs.writeFileSync('src/navigation/AppNavigator.js', nav);
}

// 2. Update MenuScreen.js
let menu = fs.readFileSync('src/screens/MenuScreen.js', 'utf8');

// Uncrop the drawer: change from 100/414 to 280/414 (which covers the menu)
menu = menu.replace(/width \* \(100 \/ 414\)/g, 'width * (280 / 414)');

// The masking view was at 480. We should push it down slightly to y=600 so it doesn't cover any menu items,
// and make it white so the drawer looks solid white from top to bottom.
menu = menu.replace(/top: width \* \(480 \/ 414\)[^}]*\}/, "top: width * (600 / 414), bottom: 0, backgroundColor: 'white' }");
menu = menu.replace(/backgroundColor: '#F8F9FF'/g, "backgroundColor: 'white'"); // make drawer solid white

// Ensure the viewBox and height are correct for Group 8 (which we restored)
// Group 8 is 414x1734
menu = menu.replace(/height=\{width \* \(1759 \/ 426\)\}/g, "height={width * (1734 / 414)}");
menu = menu.replace(/viewBox="0 0 426 1759"/g, 'viewBox="0 0 414 1734"');

// Wire up the buttons in the menu
// Button 1: Home (y ~ 140)
// Button 2: Profile (y ~ 200)
// Button 3: Cases (y ~ 260) -> active in Group 8
// Wait, we need to add the buttons if they aren't there!
// The touch areas are currently:
// <TouchableOpacity style={[styles.touchArea, { top: s(20), left: 0, width: width * (100/414), height: s(60) }]} ...
// <TouchableOpacity style={[styles.touchArea, { top: s(330), left: 0, width: width * (100/414), height: s(60) }]} ... Logout

let touchAreas = `
            {/* Close Menu */}
            <TouchableOpacity 
              style={[styles.touchArea, { top: s(20), left: s(0), width: width * (280/414), height: s(60) }]} 
              onPress={closeMenu}
            />
            {/* Home Navigation */}
            <TouchableOpacity 
              style={[styles.touchArea, { top: s(130), left: s(0), width: width * (280/414), height: s(60) }]} 
              onPress={() => { closeMenu(); setTimeout(() => navigation.navigate('AdminDashboard'), 300); }}
            />
            {/* Profile Navigation */}
            <TouchableOpacity 
              style={[styles.touchArea, { top: s(200), left: s(0), width: width * (280/414), height: s(60) }]} 
              onPress={() => { console.log('Profile Pressed'); closeMenu(); }}
            />
            {/* Cases Navigation */}
            <TouchableOpacity 
              style={[styles.touchArea, { top: s(260), left: s(0), width: width * (280/414), height: s(60) }]} 
              onPress={() => { closeMenu(); setTimeout(() => navigation.navigate('CasesDashboard'), 300); }}
            />
            {/* Logout Navigation */}
            <TouchableOpacity 
              style={[styles.touchArea, { top: s(500), left: s(0), width: width * (280/414), height: s(60) }]} 
              onPress={() => {
                closeMenu();
                setTimeout(() => {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'Login' }],
                  });
                }, 300);
              }}
            />
`;

menu = menu.replace(/<View style=\{styles\.overlay\}>[\s\S]*?<\/View>/, `<View style={styles.overlay}>\n${touchAreas}\n          </View>`);
fs.writeFileSync('src/screens/MenuScreen.js', menu);

// 3. Fix AdminDashboardScreen (Home) so it navigates to Cases if the user presses the 'Cases' card (maybe card 4?)
let home = fs.readFileSync('src/screens/AdminDashboardScreen.js', 'utf8');
// Link one of the cards to Cases
home = home.replace(
  "onPress={() => console.log('Card 4')}",
  "onPress={() => navigation.navigate('CasesDashboard')}"
);
// Also link a list item to Cases
home = home.replace(
  "onPress={() => console.log('List 1')}",
  "onPress={() => navigation.navigate('CasesDashboard')}"
);
fs.writeFileSync('src/screens/AdminDashboardScreen.js', home);

console.log('Fixed navigation and menu layout');
