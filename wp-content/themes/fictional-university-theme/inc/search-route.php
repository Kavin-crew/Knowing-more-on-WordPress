<?php 
// /wp-json/university/v1/search
function universityRegisterSearchRoute()
{
    register_rest_route('university/v1', 'search', array(
        'methods' => WP_REST_SERVER::READABLE,
        'callback' => 'universitySearchResults',
    ));
}
function universitySearchResults(){
    return "Welcome to the search route";
}

add_action("rest_api_init","universityRegisterSearchRoute");