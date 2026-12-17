function login ( Address, Password )
{
	/* Check input
	 */
	if ( typeof Address != 'object' )
		Address = new XMPPAddress( new String( Address ) );
	if ( typeof Password != 'string' )
		Password = new String( Password );

	/* Hide the sign in dialog
	 */
	document.getElementById( 'content-dialog' ).style.display = 'block';
	document.getElementById( 'signin-dialog' ).style.display = 'none';
	external.wnd.MinWidth = 0;
	external.wnd.MinHeight = 0;
	external.wnd.setSize( Math.max( external.globals( 'lastwidth' ), 50 ), Math.max( external.globals( 'lastheight' ), 50 ) );

	/* Reset the client
	 */
	external.globals( 'XMPPReconnect' ) = false;
	external.globals( 'headlines' ) = new Array();
	external.globals( 'block' ).RemoveAll();
	external.globals( 'ChatSessionPool' ).Clear();
	external.globals( 'ClientRoster' ).Clear();

	/* Copy default conference bookmarks to profile directory
	 */
	if ( ! external.FileExists( external.globals( 'usersdir' ) + 'Profiles\\' + ( Address.User.length ? Address.User + '@' + Address.Host : Address.Host ) + '\\bookmarks.xml' )
		&& external.FileExists( external.globals( 'cwd' ) + '..\\settings\\bookmarks.xml' )
	)
		external.File( external.globals( 'cwd' ) + '..\\settings\\bookmarks.xml' ).Copy(
			external.globals( 'usersdir' ) +
			'Profiles\\' +
			( Address.User.length ? Address.User + '@' + Address.Host : Address.Host ) +
			'\\bookmarks.xml'
		);

	/* Load the profile settings from the disk
	 */
	LoadProfile( Address );
	var cfg = external.globals( 'cfg' );

	/* Authentication credentials
	 */
	cfg( 'password' ) = Password;
	cfg( 'username' ) = Address.User;
	cfg( 'server' ) = Address.Host;

	/* Default resource
	 */
	if ( Address.Resource.length )
		cfg( 'resource' ) = Address.Resource;
	else if ( ! cfg( 'resource' ).length )
		cfg( 'resource' ) = external.globals( 'softwarename' );

	/* Display the window
	 */
	external.notifyIcon.setText( external.globals( 'softwarename' ) );
	external.notifyIcon.update();
	external.wnd.setIcon( external.globals(	'cwd' )	+ '..\\images\\brand\\default.ico' );
	external.globals( 'ClientPluginContainer' ).Plugins.Item( '/roster' ).ClientPluginTab.Activate();
	external.globals( 'ClientRoster' ).Search.Close();

	/* Save the login data
	 */
	if ( ! external.globals( 'sspiserver' ).length )
	{
		external.globals( 'last_password' ) = pass_code( true, Password );
		external.globals( 'last_address' ) = Address.ShortAddress();
		SaveCommonProfile();
	}

	/* Connect to the server
	 */
	mode_new( parseInt( cfg( 'lastmode' ), 10 ), cfg( 'lastmsg' ) );
	
	/* Переключение между режимами: ростер и чаты в одном окне или в разных
	 */
	var OneWindowMode = external.globals( 'cfg' ).Item( 'onewindow' ).toString() == 'true';
	ApplyOneWindowLayout( OneWindowMode );
}

	
function ApplyOneWindowLayout( OneWindowMode )
{
	var chatTD   = document.getElementById( 'chat-content' );
	var rosterTD = document.getElementById( 'roster-content' );
	var tabbarTD = document.getElementById( 'tab-bar' );

	if (OneWindowMode)
	{
		// Чаты в главном окне — chat-area нужен
		chatTD.style.display = '';
		rosterTD.style.width = '';       // вернётся CSS 400px
		if ( tabbarTD ) tabbarTD.colSpan = 2;
		var OneWindowMaximized = external.globals( 'cfg' ).Item( 'onewindow_maximized' ).toString() == 'true';
		if ( OneWindowMaximized )
		{
			external.wnd.Maximize();
		} else {
			var cfg = external.globals( 'cfg' );
			cfg( 'onewindow_width' ) = Math.max( 800, parseInt( cfg( 'onewindow_width' ), 10 ) );
			cfg( 'onewindow_height' ) = Math.max( 600, parseInt( cfg( 'onewindow_height' ), 10 ) );
			cfg( 'onewindow_left' ) = Math.max( 200, parseInt( cfg( 'onewindow_left' ), 10 ) );
			cfg( 'onewindow_top' ) = Math.max( 100, parseInt( cfg( 'onewindow_top' ), 10 ) );
			external.wnd.setPos( cfg( 'onewindow_left' ), cfg( 'onewindow_top' ) );
			external.wnd.setSize( cfg( 'onewindow_width' ), cfg( 'onewindow_height' ) );
		}
	} else {
		// Чаты в отдельных окнах — chat-area пустой, скрываем
		chatTD.style.display = 'none';
		rosterTD.style.width = '100%';   // растягиваем ростер
		if ( tabbarTD ) tabbarTD.colSpan = 1;
	}

	// На MSHTML иногда полезно пнуть перерасчёт лэйаута
	var tbl = document.getElementById( 'content-dialog' );
	if (tbl)
	{
		tbl.style.display = 'none';
		tbl.style.display = '';
	}
}
