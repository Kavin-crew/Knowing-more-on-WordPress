<?php 
// /wp-json/university/v1/search
function universityRegisterSearchRoute()
{
    register_rest_route('university/v1', 'search', array(
        'methods' => WP_REST_SERVER::READABLE, // GET
        'callback' => 'universitySearchResults',
    ));
}
function universitySearchResults($data){
    $mainQuery = new WP_Query(array(
        "post_type" => array("post", "page","professor", "program", "location", "event"),
        "s"=> sanitize_text_field($data['term']),
    ));

    $results = array(
        "generalInfo" => array(),
        "professors"=> array(),
        "programs"=> array(),
        "events"=> array(),
        "locations"=> array()        ,
    );

    while($mainQuery->have_posts()){
        $mainQuery->the_post();
        $photo = get_the_post_thumbnail_url(get_the_ID(), 'professorLandscape');
        $thumbnail_id = get_post_thumbnail_id(get_the_ID());
        $photo_alt = get_post_meta($thumbnail_id, '_wp_attachment_image_alt', true);
        
        if(get_post_type() == "post" OR get_post_type() == "page"){
                array_push($results["generalInfo"], array(
                'title' => get_the_title(),
                'permalink' => get_the_permalink(),
                'type' => get_post_type(),
                'authorName' => get_the_author(),
            ));
        }

        if(get_post_type() == "professor"){
                array_push($results["professors"], array(
                'title' => get_the_title(),
                'permalink' => get_the_permalink(),
                'photo' => "$photo ? : 'https://images.unsplash.com/photo-1683322001857-f4d932a40672?q=80&w=684&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
                'photo_alt' => $photo_alt ?: get_the_title()
            ));
        }

        if(get_post_type() == "program"){
                array_push($results["programs"], array(
                'title' => get_the_title(),
                'permalink' => get_the_permalink(),
            ));
        }

        if(get_post_type() == "location"){
                array_push($results["locations"], array(
                'title' => get_the_title(),
                'permalink' => get_the_permalink(),
            ));
        }

        if(get_post_type() == "event"){
                array_push($results["events"], array(
                'title' => get_the_title(),
                'permalink' => get_the_permalink(),
                'month' => get_field('event_date') ? date_i18n("M", strtotime(get_field('event_date'))) : "",
                'day' => get_field('event_date') ? date_i18n("d", strtotime(get_field('event_date'))) :"",
                'excerpt' => get_the_excerpt(),
                'description' => get_the_content(),
            ));
        }
    }
    return $results;
}

add_action("rest_api_init","universityRegisterSearchRoute");