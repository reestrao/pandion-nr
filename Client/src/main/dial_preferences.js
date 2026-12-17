function dial_preferences ( section )
{
	if ( external.windows.Exists( 'preferences' ) )
	{
		external.windows( 'preferences' ).Do( 'tree_goto', section );
		if ( external.windows( 'preferences' ).isMinimized )
			external.windows( 'preferences' ).restore();
		external.windows( 'preferences' ).focus();
	}
	else
		with ( external.createWindow( 'preferences', external.globals( 'cwd' ) + 'preferences.html', new Array( window, section ) ) )
		{
			var preferencesWidth = 610;
			var preferencesHeight = 320;
			setTitle( external.globals( 'Translator' ).Translate( 'main', 'wnd_settings' ) );
			setIcon( external.globals( 'cwd' ) + '..\\images\\preferences\\tools.ico' );
			resizeable( false );
			showMinBox( true );
			setSize( preferencesWidth, preferencesHeight );
			setPos( ( screen.availWidth - preferencesWidth ) / 2, ( screen.availHeight - preferencesHeight ) / 2 );
		}
}
