function dial_chat ( Address )
{
	var SessionPool = external.globals( 'ChatSessionPool' );

	if ( typeof Address == 'string' )
		Address = new XMPPAddress( Address );

	var TabbedWindows = external.globals( 'cfg' ).Item( 'tabbedchat' ).toString() == 'true';

	if ( SessionPool.GetTracker( Address ) ) // Если чат уже существует
	{
		var Tracker = SessionPool.GetTracker( Address );
		if ( Tracker.Address.LongAddress() != Address.LongAddress() )
		{
			Tracker.Address = Address;
			Tracker.DrawContainerInfo();
		}
		Tracker.Activate( true );
	}
	else
	{
		if ( TabbedWindows && SessionPool.Containers.Count ) // Вкладки + Контейнер существует
		{
			var ContainerNames = ( new VBArray( SessionPool.Containers.Keys() ) ).toArray();
			SessionPool.Containers.Item( ContainerNames[0] ).CreateTracker( Address );
		}
		else if ( TabbedWindows && SessionPool.ContainersLoading.Count ) // Вкладки + Контейнер загружается
		{
			if ( ! SessionPool.TrackersLoading.Exists( Address.ShortAddress() ) )
				SessionPool.TrackersLoading.Add( Address.ShortAddress(), Address );
		}
		else if ( ! SessionPool.TrackersLoading.Exists( Address.ShortAddress() ) ) // Нет контейнера
		{
			SessionPool.CreateContainer( Address );
		}
	}
}
